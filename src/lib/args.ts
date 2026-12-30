import { AxiError } from 'axi-sdk-js';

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

export function extractGlobalFlags(argv: readonly string[]): {
  json: boolean;
  full: boolean;
  confirm: boolean;
  help: boolean;
  paramsJson?: string;
  rest: string[];
} {
  let json = false;
  let full = false;
  let confirm = false;
  let help = false;
  let paramsJson: string | undefined;
  const rest: string[] = [];

  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === '--json') {
      json = true;
    } else if (token === '--full') {
      full = true;
    } else if (token === '--confirm') {
      confirm = true;
    } else if (token === '--help' || token === '-h') {
      help = true;
    } else if (token === '--params') {
      const next = argv[i + 1];
      if (next === undefined) {
        throw new AxiError('Flag --params requires a JSON object argument.', 'VALIDATION_ERROR');
      }
      paramsJson = next;
      i++;
    } else if (token.startsWith('--params=')) {
      paramsJson = token.slice('--params='.length);
    } else {
      rest.push(token);
    }
  }

  return { json, full, confirm, help, paramsJson, rest };
}

export function coerceValue(raw: string, spec: ParamSpec): unknown {
  if (spec.type === 'boolean') {
    if (raw === 'true' || raw === '1' || raw === 'yes') return true;
    if (raw === 'false' || raw === '0' || raw === 'no') return false;
    throw new AxiError(
      `Flag --${spec.flag} expects a boolean (true/false), got "${raw}".`,
      'VALIDATION_ERROR',
    );
  }
  if (spec.type === 'integer' || spec.type === 'number') {
    const num = Number(raw);
    if (!Number.isFinite(num)) {
      throw new AxiError(
        `Flag --${spec.flag} expects a ${spec.type}, got "${raw}".`,
        'VALIDATION_ERROR',
      );
    }
    if (spec.type === 'integer' && !Number.isInteger(num)) {
      throw new AxiError(
        `Flag --${spec.flag} expects an integer, got "${raw}".`,
        'VALIDATION_ERROR',
      );
    }
    return num;
  }
  if (spec.type === 'array') {
    const trimmed = raw.trim();
    if (trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (!Array.isArray(parsed)) throw new Error('not array');
        return parsed;
      } catch {
        throw new AxiError(
          `Flag --${spec.flag} expects a JSON array or comma-separated list.`,
          'VALIDATION_ERROR',
        );
      }
    }
    return trimmed === '' ? [] : trimmed.split(',').map((s) => s.trim()).filter(Boolean);
  }
  if (spec.type === 'object') {
    try {
      const parsed = JSON.parse(raw);
      if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('not object');
      }
      return parsed;
    } catch {
      throw new AxiError(
        `Flag --${spec.flag} expects a JSON object string.`,
        'VALIDATION_ERROR',
      );
    }
  }
  return raw;
}

export function parseParams(
  argv: readonly string[],
  specs: readonly ParamSpec[],
  options: {
    commandLabel: string;
    defaultProjectId?: string;
    requireConfirm?: boolean;
    confirmReason?: string;
  },
): ParsedFlags {
  const globals = extractGlobalFlags(argv);
  const values: Record<string, unknown> = {};

  if (globals.paramsJson !== undefined) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(globals.paramsJson);
    } catch {
      throw new AxiError('Flag --params must be valid JSON.', 'VALIDATION_ERROR');
    }
    if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new AxiError(
        'Flag --params must be a JSON object (e.g. \'{"projectId":"..."}\').',
        'VALIDATION_ERROR',
      );
    }
    Object.assign(values, parsed as Record<string, unknown>);
  }

  const map = new Map<string, ParamSpec>();
  for (const s of specs) {
    map.set(s.flag.toLowerCase(), s);
    map.set(s.name.toLowerCase(), s);
  }

  const tokens = globals.rest;
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    if (!tok.startsWith('--')) {
      throw new AxiError(
        `Unexpected positional argument "${tok}" for ${options.commandLabel}. Use named flags (--flag value) or --params '{...}'.`,
        'VALIDATION_ERROR',
        [`Run openseo-axi ${options.commandLabel} --help to see valid flags.`],
      );
    }

    const body = tok.slice(2);
    const eq = body.indexOf('=');
    const rawKey = eq >= 0 ? body.slice(0, eq) : body;
    const inlineVal = eq >= 0 ? body.slice(eq + 1) : undefined;

    const spec = map.get(rawKey.toLowerCase());
    if (!spec) {
      throw new AxiError(
        `Unknown flag --${rawKey} for ${options.commandLabel}.`,
        'VALIDATION_ERROR',
        [`Run openseo-axi ${options.commandLabel} --help to see valid flags.`],
      );
    }

    if (spec.type === 'boolean' && inlineVal === undefined) {
      const next = tokens[i + 1];
      if (next !== undefined && !next.startsWith('--')) {
        values[spec.name] = coerceValue(next, spec);
        i++;
      } else {
        values[spec.name] = true;
      }
      continue;
    }

    let rawVal: string;
    if (inlineVal !== undefined) {
      rawVal = inlineVal;
    } else {
      const next = tokens[i + 1];
      if (next === undefined) {
        throw new AxiError(`Flag --${spec.flag} requires a value.`, 'VALIDATION_ERROR');
      }
      rawVal = next;
      i++;
    }

    const coerced = coerceValue(rawVal, spec);
    if (spec.enum && !spec.enum.includes(coerced as string | number | boolean)) {
      throw new AxiError(
        `Invalid value "${String(coerced)}" for --${spec.flag}. Allowed: ${spec.enum.join(', ')}.`,
        'VALIDATION_ERROR',
      );
    }
    values[spec.name] = coerced;
  }

  // Apply default project ID if supported and not provided
  if (options.defaultProjectId) {
    for (const spec of specs) {
      if (spec.fromDefaultProject && values[spec.name] === undefined) {
        values[spec.name] = options.defaultProjectId;
      }
    }
  }

  if (!globals.help) {
    const missing = specs.filter((s) => s.required && values[s.name] === undefined);
    if (missing.length > 0) {
      throw new AxiError(
        `Missing required flag(s) for ${options.commandLabel}: ${missing.map((m) => `--${m.flag}`).join(', ')}.`,
        'VALIDATION_ERROR',
        [`Run openseo-axi ${options.commandLabel} --help for usage.`],
      );
    }

    if (options.requireConfirm && !globals.confirm) {
      const reason = options.confirmReason ?? 'this action modifies data or spends credits';
      throw new AxiError(
        `Command "${options.commandLabel}" requires --confirm (${reason}).`,
        'VALIDATION_ERROR',
        [`Re-run with --confirm once you have verified the action and any credit cost.`],
      );
    }
  }

  return {
    json: globals.json,
    full: globals.full,
    confirm: globals.confirm,
    help: globals.help,
    paramsJson: globals.paramsJson,
    values,
  };
}
