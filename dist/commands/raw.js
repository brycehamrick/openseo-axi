import { AxiError } from 'axi-sdk-js';
import { extractGlobalFlags } from '../lib/args.js';
import { formatResult } from '../lib/output.js';
import { createClient } from './shared.js';
export const RAW_HELP = [
    'openseo-axi raw — Direct escape hatch to the OpenSEO MCP server.',
    '',
    'Subcommands:',
    '  tools                              List all MCP tools exposed by the connected server (free).',
    '  call <tool-name> [--args \'{...}\'] Call any MCP tool directly (requires --confirm).',
    '',
    'Global flags: --json, --full, --confirm',
].join('\n');
export async function rawCommand(argv) {
    const [sub, ...rest] = argv;
    if (!sub || sub === '--help' || sub === '-h') {
        return RAW_HELP;
    }
    if (sub === 'tools') {
        const flags = extractGlobalFlags(rest);
        const { client } = createClient();
        const tools = await client.listTools();
        const rows = tools.map((t) => ({
            name: t.name,
            title: t.title ?? null,
            readOnly: t.annotations?.readOnlyHint ?? null,
            destructive: t.annotations?.destructiveHint ?? null,
        }));
        const formatted = formatResult(rows, {
            json: flags.json,
            full: flags.full,
            emptyMessage: '0 tools returned',
            help: ['openseo-axi raw call <tool-name> --args \'{}\' --confirm'],
        });
        return flags.json
            ? JSON.stringify(formatted, null, 2)
            : formatted;
    }
    if (sub === 'call') {
        const toolName = rest[0];
        if (!toolName || toolName.startsWith('-')) {
            throw new AxiError('Usage: openseo-axi raw call <tool-name> [--args \'<json>\'] --confirm', 'VALIDATION_ERROR');
        }
        const after = rest.slice(1);
        let argsJson = '{}';
        const filtered = [];
        for (let i = 0; i < after.length; i++) {
            const tok = after[i];
            if (tok === '--args') {
                const next = after[i + 1];
                if (next === undefined) {
                    throw new AxiError('Flag --args requires a JSON object.', 'VALIDATION_ERROR');
                }
                argsJson = next;
                i++;
            }
            else if (tok.startsWith('--args=')) {
                argsJson = tok.slice('--args='.length);
            }
            else {
                filtered.push(tok);
            }
        }
        const flags = extractGlobalFlags(filtered);
        let parsedArgs;
        try {
            const parsed = JSON.parse(argsJson);
            if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
                throw new Error('not object');
            }
            parsedArgs = parsed;
        }
        catch {
            throw new AxiError('Flag --args must be a valid JSON object.', 'VALIDATION_ERROR');
        }
        if (!flags.confirm) {
            throw new AxiError(`Command "raw call ${toolName}" requires --confirm because arbitrary MCP tools may modify data or spend credits.`, 'VALIDATION_ERROR', [`Re-run with --confirm to execute ${toolName}.`]);
        }
        const { client } = createClient();
        const result = await client.callTool(toolName, parsedArgs);
        const formatted = formatResult(result, {
            json: flags.json,
            full: flags.full,
            help: ['openseo-axi raw tools'],
        });
        return flags.json
            ? JSON.stringify(formatted, null, 2)
            : formatted;
    }
    throw new AxiError(`Unknown raw subcommand "${sub}". Use "tools" or "call".`, 'VALIDATION_ERROR', ['openseo-axi raw --help']);
}
