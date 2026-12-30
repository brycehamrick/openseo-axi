/**
 * Defensive normalization helpers for TOON output and MCP payloads.
 */

export function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

export function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

/**
 * Ensures every row in a list shares the exact same key set (missing cells = null)
 * so axi-sdk-js TOON renders a compact table instead of collapsing into an object list.
 */
export function stableRows(
  rows: readonly Record<string, unknown>[],
  preferredKeys?: readonly string[],
): Record<string, unknown>[] {
  if (rows.length === 0) return [];
  const keySet = new Set<string>(preferredKeys ?? []);
  for (const row of rows) {
    for (const k of Object.keys(row)) keySet.add(k);
  }
  const keys = Array.from(keySet);
  return rows.map((row) => {
    const out: Record<string, unknown> = {};
    for (const k of keys) {
      const v = row[k];
      out[k] = v === undefined ? null : v;
    }
    return out;
  });
}

export function pickKeys(
  row: Record<string, unknown>,
  keys: readonly string[],
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const k of keys) {
    const v = row[k];
    out[k] = v === undefined ? null : v;
  }
  return out;
}

export function parseJsonString(raw: string, label = 'JSON'): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    throw new Error(`Invalid ${label}.`);
  }
}
