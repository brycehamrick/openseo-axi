import { readFileSync } from 'node:fs';
import { type AxiCliCommand, type AxiCliOptions, runAxiCli } from 'axi-sdk-js';
import { COMMAND_FAMILIES } from './data/catalog.js';
import { makeFamilyHandler } from './commands/family.js';
import { homeCommand } from './commands/home.js';
import { rawCommand, RAW_HELP } from './commands/raw.js';
import { formatFamilyHelp } from './commands/shared.js';
import { loadDotEnv } from './lib/env.js';

const pkg = JSON.parse(
  readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
) as { name: string; version: string };

export const COMMAND_NAMES: readonly string[] = [
  'whoami',
  ...COMMAND_FAMILIES.map((f) => f.name),
  'raw',
];

export const COMMAND_HELP: Record<string, string> = {
  whoami: 'openseo-axi whoami — Show connected account, server mode, scopes, and remaining credits (free).',
  ...Object.fromEntries(COMMAND_FAMILIES.map((f) => [f.name, formatFamilyHelp(f)])),
  raw: RAW_HELP,
};

export const TOP_LEVEL_HELP = [
  `openseo-axi v${pkg.version} — AXI-compliant CLI wrapper for the OpenSEO MCP server (/mcp)`,
  '',
  'Commands:',
  '  whoami         Show connected account, mode, scopes, and remaining credits (free)',
  ...COMMAND_FAMILIES.map((f) => `  ${f.name.padEnd(14)} ${f.description}`),
  '  raw            Direct escape hatch: raw tools | raw call <tool> --args \'{...}\' --confirm',
  '',
  'Global flags:',
  '  --help         Show help for a family or subcommand',
  '  --json         Output raw MCP response as JSON',
  '  --full         Disable row and string truncation',
  '  --confirm      Required for credit-spending and destructive operations',
  '  --params       Pass extra or full MCP tool arguments as JSON',
].join('\n');

export function buildCliConfig(argv: string[] = process.argv.slice(2)): AxiCliOptions {
  const commands: Record<string, AxiCliCommand<undefined>> = {
    whoami: (args) => homeCommand(args),
    raw: (args) => rawCommand(args),
  };

  for (const family of COMMAND_FAMILIES) {
    commands[family.name] = makeFamilyHandler(family);
  }

  return {
    packageName: pkg.name,
    version: pkg.version,
    description:
      'AXI-compliant CLI wrapper for the OpenSEO MCP server (hosted openseo.so and self-hosted).',
    argv,
    topLevelHelp: TOP_LEVEL_HELP,
    commands,
    home: (args) => homeCommand(args),
    getCommandHelp: (cmd) => COMMAND_HELP[cmd] ?? null,
  };
}

export async function main(argv: string[] = process.argv.slice(2)): Promise<void> {
  loadDotEnv();
  await runAxiCli(buildCliConfig(argv));
}

if (process.argv[1]?.endsWith('index.js')) {
  await main();
}
