import { AxiError } from 'axi-sdk-js';
import type { FamilySpec } from '../data/catalog.js';
import { parseParams } from '../lib/args.js';
import { formatResult } from '../lib/output.js';
import { createClient, formatFamilyHelp, formatSubcommandHelp } from './shared.js';

export function makeFamilyHandler(family: FamilySpec) {
  return async (argv: string[]): Promise<string | Record<string, unknown>> => {
    const [subName, ...rest] = argv;
    if (!subName || subName === '--help' || subName === '-h') {
      return formatFamilyHelp(family);
    }

    const sub = family.subcommands.find((s) => s.name === subName);
    if (!sub) {
      throw new AxiError(
        `Unknown subcommand "${subName}" for ${family.name}.`,
        'VALIDATION_ERROR',
        [`Run openseo-axi ${family.name} --help to list valid subcommands.`],
      );
    }

    if (rest.includes('--help') || rest.includes('-h')) {
      return formatSubcommandHelp(family, sub);
    }

    // Validate flags and --confirm BEFORE loading credentials or touching the network
    const envProjectId = process.env.OPENSEO_PROJECT_ID?.trim() || undefined;
    const parsed = parseParams(rest, sub.params, {
      commandLabel: `${family.name} ${sub.name}`,
      defaultProjectId: envProjectId,
      requireConfirm: Boolean(sub.spendsCredits || sub.destructive),
      confirmReason: sub.confirmReason,
    });

    const { client } = createClient();
    const result = await client.callTool(sub.tool, parsed.values);

    const formatted = formatResult(result, {
      json: parsed.json,
      full: parsed.full,
      help: [
        `openseo-axi ${family.name} --help`,
        `openseo-axi raw call ${sub.tool} --help`,
      ],
    });
    return parsed.json
      ? JSON.stringify(formatted, null, 2)
      : (formatted as string | Record<string, unknown>);
  };
}
