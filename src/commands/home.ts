import { asArray, asRecord, stableRows } from '../lib/coerce.js';
import { createClient } from './shared.js';
import { extractGlobalFlags } from '../lib/args.js';

export async function homeCommand(argv: string[]): Promise<string | Record<string, unknown>> {
  const flags = extractGlobalFlags(argv);
  const { client } = createClient();

  const whoami = await client.callTool('whoami', {});
  const projectsPayload = await client.callTool('list_projects', {});

  if (flags.json) {
    return JSON.stringify({ whoami, projects: projectsPayload }, null, 2);
  }

  const whoObj = asRecord(whoami) ?? {};
  const projObj = asRecord(projectsPayload) ?? {};
  const rawProjects = asArray(projObj.projects)
    .map((p) => asRecord(p))
    .filter((p): p is Record<string, unknown> => p !== null);

  const projectRows = stableRows(
    rawProjects.slice(0, flags.full ? rawProjects.length : 10).map((p) => ({
      id: p.id ?? null,
      name: p.name ?? null,
      domain: p.domain ?? null,
      market: p.locationCode && p.languageCode ? `${p.locationCode}/${p.languageCode}` : null,
    })),
    ['id', 'name', 'domain', 'market'],
  );

  const firstId = rawProjects[0]?.id ? String(rawProjects[0].id) : '<project-id>';

  return {
    account: whoObj.userEmail ?? null,
    mode: whoObj.mode ?? null,
    creditsRemaining: whoObj.creditsRemaining ?? null,
    projectCount: rawProjects.length,
    projects: projectRows,
    help: [
      `openseo-axi projects context-get --project-id ${firstId}`,
      `openseo-axi keywords saved --project-id ${firstId}`,
      `openseo-axi gsc sites`,
      `openseo-axi raw tools`,
    ],
  };
}
