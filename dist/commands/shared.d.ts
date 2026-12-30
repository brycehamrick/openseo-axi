import type { FamilySpec, SubcommandSpec } from '../data/catalog.js';
import { OpenSeoMcpClient } from '../api/mcp-client.js';
export declare function formatFamilyHelp(family: FamilySpec): string;
export declare function formatSubcommandHelp(family: FamilySpec, sub: SubcommandSpec): string;
export declare function createClient(): {
    client: OpenSeoMcpClient;
    defaultProjectId?: string;
};
