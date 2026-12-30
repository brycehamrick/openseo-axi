export const DEFAULT_MAX_STRING = 500;
export const DEFAULT_MAX_ROWS = 50;

export interface TruncateOptions {
  full?: boolean;
  maxString?: number;
  maxRows?: number;
}

export function truncateString(value: string, max = DEFAULT_MAX_STRING): string {
  if (value.length <= max) return value;
  const omitted = value.length - max;
  return `${value.slice(0, max)}... [${omitted} more chars; pass --full]`;
}

export function truncateValue(value: unknown, options: TruncateOptions = {}): unknown {
  if (options.full) return value;
  const maxString = options.maxString ?? DEFAULT_MAX_STRING;
  const maxRows = options.maxRows ?? DEFAULT_MAX_ROWS;

  if (typeof value === 'string') {
    return truncateString(value, maxString);
  }
  if (Array.isArray(value)) {
    const sliced = value.slice(0, maxRows).map((item) => truncateValue(item, options));
    if (value.length > maxRows) {
      return {
        items: sliced,
        shown: maxRows,
        total: value.length,
        truncated: true,
        hint: `${value.length - maxRows} more items omitted; pass --full`,
      };
    }
    return sliced;
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = truncateValue(v, options);
    }
    return out;
  }
  return value;
}
