import { asArray, asRecord, stableRows } from './coerce.js';
import { truncateValue } from './truncate.js';
/**
 * Formats an MCP result for AXI output.
 * - With --json: returns raw payload verbatim (still preserving structured errors upstream).
 * - Default (TOON): returns compact rows with stable keys, truncation hints, and help[].
 */
export function formatResult(data, options = {}) {
    if (options.json) {
        return data;
    }
    if (data === null || data === undefined) {
        return {
            result: options.emptyMessage ?? '0 results',
            ...(options.help?.length ? { help: options.help } : {}),
        };
    }
    if (Array.isArray(data)) {
        if (data.length === 0) {
            return {
                items: [],
                count: 0,
                message: options.emptyMessage ?? '0 results',
                ...(options.help?.length ? { help: options.help } : {}),
            };
        }
        const maxRows = options.full ? data.length : 50;
        const records = data.slice(0, maxRows).map((r) => asRecord(r));
        const allObjects = records.every((r) => r !== null);
        const items = allObjects
            ? stableRows(records)
            : data.slice(0, maxRows).map((v) => truncateValue(v, { full: options.full }));
        const out = {
            count: data.length,
            items,
        };
        if (data.length > maxRows) {
            out.truncated = `${data.length - maxRows} more items omitted; pass --full`;
        }
        if (options.help?.length)
            out.help = options.help;
        return out;
    }
    const obj = asRecord(data);
    if (obj) {
        const out = {};
        for (const [k, v] of Object.entries(obj)) {
            if (v === undefined) {
                out[k] = null;
            }
            else if (Array.isArray(v)) {
                if (v.length === 0) {
                    out[k] = [];
                }
                else {
                    const maxRows = options.full ? v.length : 50;
                    const sliced = v.slice(0, maxRows);
                    const recList = sliced.map((item) => asRecord(item));
                    out[k] = recList.every((r) => r !== null)
                        ? stableRows(recList)
                        : sliced.map((item) => truncateValue(item, { full: options.full }));
                    if (v.length > maxRows) {
                        out[`${k}Truncated`] = `${v.length - maxRows} more omitted; pass --full`;
                    }
                }
            }
            else {
                out[k] = truncateValue(v, { full: options.full });
            }
        }
        if (options.help?.length)
            out.help = options.help;
        return out;
    }
    return options.help?.length ? { value: data, help: options.help } : data;
}
export function extractArray(data, key) {
    const obj = asRecord(data);
    if (!obj)
        return [];
    return asArray(obj[key])
        .map((item) => asRecord(item))
        .filter((item) => item !== null);
}
