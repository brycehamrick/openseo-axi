import { describe, expect, it, vi } from 'vitest';
import { COMMAND_FAMILIES } from '../src/data/catalog.js';
import { buildCliConfig, COMMAND_NAMES } from '../src/index.js';

describe('commands & confirm gates', () => {
  it('registers all expected command families plus whoami and raw', () => {
    const cfg = buildCliConfig();
    for (const name of COMMAND_NAMES) {
      expect(cfg.commands[name]).toBeDefined();
      expect(typeof cfg.getCommandHelp?.(name)).toBe('string');
    }
  });

  it('blocks credit-spending and destructive commands without --confirm BEFORE any network call', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const cfg = buildCliConfig();

    const gated: Array<{ family: string; sub: string; args: string[] }> = [];
    for (const fam of COMMAND_FAMILIES) {
      for (const sub of fam.subcommands) {
        if (sub.spendsCredits || sub.destructive) {
          const fakeArgs: string[] = [sub.name];
          for (const p of sub.params) {
            if (p.required) {
              fakeArgs.push(`--${p.flag}`);
              if (p.type === 'integer' || p.type === 'number') fakeArgs.push('100');
              else if (p.type === 'boolean') fakeArgs.push('true');
              else if (p.type === 'array') fakeArgs.push('item1');
              else fakeArgs.push('placeholder');
            }
          }
          gated.push({ family: fam.name, sub: sub.name, args: fakeArgs });
        }
      }
    }

    expect(gated.length).toBeGreaterThan(20);
    for (const item of gated) {
      await expect(cfg.commands[item.family](item.args, {} as never)).rejects.toThrow(/--confirm/);
    }
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });

  it('returns bare string help for family and subcommand', async () => {
    const cfg = buildCliConfig();
    const famHelp = await cfg.commands.keywords(['--help'], {} as never);
    expect(typeof famHelp).toBe('string');
    expect(String(famHelp)).toContain('openseo-axi keywords');

    const subHelp = await cfg.commands.keywords(['research', '--help'], {} as never);
    expect(typeof subHelp).toBe('string');
    expect(String(subHelp)).toContain('--confirm');
  });

  it('raw call requires --confirm before network', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    const cfg = buildCliConfig();
    await expect(cfg.commands.raw(['call', 'whoami'], {} as never)).rejects.toThrow(/--confirm/);
    expect(fetchSpy).not.toHaveBeenCalled();
    fetchSpy.mockRestore();
  });
});
