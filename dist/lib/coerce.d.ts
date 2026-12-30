/**
 * Defensive normalization helpers for TOON output and MCP payloads.
 */
export declare function asRecord(value: unknown): Record<string, unknown> | null;
export declare function asArray(value: unknown): unknown[];
/**
 * Ensures every row in a list shares the exact same key set (missing cells = null)
 * so axi-sdk-js TOON renders a compact table instead of collapsing into an object list.
 */
export declare function stableRows(rows: readonly Record<string, unknown>[], preferredKeys?: readonly string[]): Record<string, unknown>[];
export declare function pickKeys(row: Record<string, unknown>, keys: readonly string[]): Record<string, unknown>;
export declare function parseJsonString(raw: string, label?: string): unknown;
