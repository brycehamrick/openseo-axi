import type { FamilySpec, SubcommandSpec } from '../data/catalog.js';
import { OpenSeoMcpClient } from '../api/mcp-client.js';
import { loadConfig } from '../lib/env.js';

export function formatFamilyHelp(family: FamilySpec): string {
  const lines = [
    `openseo-axi ${family.name} — ${family.description}`,
    '',
    'Subcommands:',
  ];
  const width = Math.max(...family.subcommands.map((s) => s.name.length), 8);
  for (const sub of family.subcommands) {
    lines.push(`  ${sub.name.padEnd(width)}  ${sub.description}`);
  }
  lines.push(
    '',
    `Run openseo-axi ${family.name} <subcommand> --help for flags.`,
    'Global flags: --json (raw response), --full (no truncation), --confirm (for writes/credits), --params \'{...}\' (pass full MCP JSON args).',
  );
  return lines.join('\n');
}

export function formatSubcommandHelp(family: FamilySpec, sub: SubcommandSpec): string {
  const tags: string[] = [];
  if (sub.spendsCredits) tags.push('spends credits');
  if (sub.destructive) tags.push('destructive');
  if (sub.spendsCredits || sub.destructive) tags.push('requires --confirm');

  const lines = [
    `openseo-axi ${family.name} ${sub.name} — ${sub.description}`,
    `MCP tool: ${sub.tool}${tags.length ? ` (${tags.join(', ')})` : ''}`,
    '',
    'Flags:',
  ];
  if (sub.params.length === 0) {
    lines.push('  (no required flags; optional --params \'{...}\')');
  } else {
    for (const p of sub.params) {
      const req = p.required ? ' (required)' : '';
      const def = p.fromDefaultProject ? ' [env: OPENSEO_PROJECT_ID]' : '';
      lines.push(`  --${p.flag} <${p.type}>${req}${def}  ${p.description}`);
    }
  }
  lines.push(
    '  --params <json>  Pass additional or full MCP tool arguments as JSON.',
    '  --json           Output raw MCP response as JSON.',
    '  --full           Disable row and string truncation.',
  );
  if (sub.spendsCredits || sub.destructive) {
    lines.push('  --confirm        Required to execute this action.');
  }
  return lines.join('\n');
}

export function createClient(): { client: OpenSeoMcpClient; defaultProjectId?: string } {
  const config = loadConfig({ requireAuth: true });
  return {
    client: new OpenSeoMcpClient(config),
    defaultProjectId: config.defaultProjectId,
  };
}
