export interface FormatOptions {
    json?: boolean;
    full?: boolean;
    help?: string[];
    emptyMessage?: string;
}
/**
 * Formats an MCP result for AXI output.
 * - With --json: returns raw payload verbatim (still preserving structured errors upstream).
 * - Default (TOON): returns compact rows with stable keys, truncation hints, and help[].
 */
export declare function formatResult(data: unknown, options?: FormatOptions): unknown;
export declare function extractArray(data: unknown, key: string): Record<string, unknown>[];
