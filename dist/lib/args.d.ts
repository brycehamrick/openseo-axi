export type ParamType = 'string' | 'number' | 'integer' | 'boolean' | 'array' | 'object';
export interface ParamSpec {
    /** MCP tool argument name (camelCase) */
    name: string;
    /** CLI flag name (kebab-case, without --) */
    flag: string;
    type: ParamType;
    required?: boolean;
    description: string;
    enum?: readonly (string | number | boolean)[];
    /** If true, defaults from OPENSEO_PROJECT_ID when omitted */
    fromDefaultProject?: boolean;
}
export interface ParsedFlags {
    json: boolean;
    full: boolean;
    confirm: boolean;
    help: boolean;
    paramsJson?: string;
    values: Record<string, unknown>;
}
export declare function extractGlobalFlags(argv: readonly string[]): {
    json: boolean;
    full: boolean;
    confirm: boolean;
    help: boolean;
    paramsJson?: string;
    rest: string[];
};
export declare function coerceValue(raw: string, spec: ParamSpec): unknown;
export declare function parseParams(argv: readonly string[], specs: readonly ParamSpec[], options: {
    commandLabel: string;
    defaultProjectId?: string;
    requireConfirm?: boolean;
    confirmReason?: string;
}): ParsedFlags;
