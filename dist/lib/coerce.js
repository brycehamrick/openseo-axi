/**
 * Defensive normalization helpers for TOON output and MCP payloads.
 */
export function asRecord(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value)
        ? value
        : null;
}
export function asArray(value) {
    return Array.isArray(value) ? value : [];
}
/**
 * Ensures every row in a list shares the exact same key set (missing cells = null)
 * so axi-sdk-js TOON renders a compact table instead of collapsing into an object list.
 */
export function stableRows(rows, preferredKeys) {
    if (rows.length === 0)
        return [];
    const keySet = new Set(preferredKeys ?? []);
    for (const row of rows) {
        for (const k of Object.keys(row))
            keySet.add(k);
    }
    const keys = Array.from(keySet);
    return rows.map((row) => {
        const out = {};
        for (const k of keys) {
            const v = row[k];
            out[k] = v === undefined ? null : v;
        }
        return out;
    });
}
export function pickKeys(row, keys) {
    const out = {};
    for (const k of keys) {
        const v = row[k];
        out[k] = v === undefined ? null : v;
    }
    return out;
}
export function parseJsonString(raw, label = 'JSON') {
    try {
        return JSON.parse(raw);
    }
    catch {
        throw new Error(`Invalid ${label}.`);
    }
}
