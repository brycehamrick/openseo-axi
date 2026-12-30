import { describe, expect, it } from 'vitest';
import { parseParams } from '../src/lib/args.js';

describe('parseParams', () => {
  const specs = [
    { name: 'projectId', flag: 'project-id', type: 'string' as const, required: true, fromDefaultProject: true, description: 'Project ID' },
    { name: 'limit', flag: 'limit', type: 'integer' as const, description: 'Limit' },
    { name: 'keywords', flag: 'keywords', type: 'array' as const, description: 'Keywords' },
    { name: 'public', flag: 'public', type: 'boolean' as const, description: 'Public' },
  ];

  it('rejects unknown flags loudly with VALIDATION_ERROR', () => {
    expect(() =>
      parseParams(['--project-id', 'p1', '--bogus', '1'], specs, { commandLabel: 'test cmd' }),
    ).toThrow(/Unknown flag --bogus/);
  });

  it('applies defaultProjectId from env', () => {
    const parsed = parseParams(['--limit', '25', '--keywords', 'seo,ai'], specs, {
      commandLabel: 'test cmd',
      defaultProjectId: 'proj-default',
    });
    expect(parsed.values).toEqual({
      projectId: 'proj-default',
      limit: 25,
      keywords: ['seo', 'ai'],
    });
  });

  it('enforces --confirm when requireConfirm is true', () => {
    expect(() =>
      parseParams(['--project-id', 'p1'], specs, {
        commandLabel: 'audit run',
        requireConfirm: true,
        confirmReason: 'spends credits',
      }),
    ).toThrow(/--confirm/);

    const ok = parseParams(['--project-id', 'p1', '--confirm'], specs, {
      commandLabel: 'audit run',
      requireConfirm: true,
    });
    expect(ok.confirm).toBe(true);
  });

  it('parses JSON object via --params', () => {
    const parsed = parseParams(['--params', '{"projectId":"p2","public":true}'], specs, {
      commandLabel: 'reports sharing',
    });
    expect(parsed.values.projectId).toBe('p2');
    expect(parsed.values.public).toBe(true);
  });
});
