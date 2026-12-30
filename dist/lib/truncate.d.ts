export declare const DEFAULT_MAX_STRING = 500;
export declare const DEFAULT_MAX_ROWS = 50;
export interface TruncateOptions {
    full?: boolean;
    maxString?: number;
    maxRows?: number;
}
export declare function truncateString(value: string, max?: number): string;
export declare function truncateValue(value: unknown, options?: TruncateOptions): unknown;
