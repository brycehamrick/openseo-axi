import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import YAML from 'yaml';
import { COMMAND_NAMES } from '../src/index.js';

const root = path.resolve(import.meta.dirname, '..');
const skillsDir = path.join(root, 'skills');

describe('skills packaging', () => {
  it('has no root SKILL.md shadowing skills/', () => {
    expect(fs.existsSync(path.join(root, 'SKILL.md'))).toBe(false);
  });

  it('ships valid frontmatter for openseo-axi and all 12 workflow skills', () => {
    const dirs = fs
      .readdirSync(skillsDir, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort();

    expect(dirs).toContain('openseo-axi');
    expect(dirs.length).toBe(13);

    for (const dir of dirs) {
      const content = fs.readFileSync(path.join(skillsDir, dir, 'SKILL.md'), 'utf8');
      const m = content.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
      expect(m, `${dir} frontmatter`).toBeTruthy();

      const fm = YAML.parse(m![1]) as { name: string; description: string };
      expect(fm.name).toBe(dir);
      expect(typeof fm.description).toBe('string');
      expect(fm.description.length).toBeGreaterThan(0);
      expect(fm.description.length).toBeLessThanOrEqual(1024);

      const descLine = m![1].split(/\r?\n/).find((l) => l.startsWith('description:'));
      expect(descLine).toMatch(/^description:\s*"/);

      // Must assume local install, never npx openseo-axi
      expect(m![2]).not.toMatch(/\bnpx\s+openseo-axi\b/);
    }
  });

  it('mentions every top-level command in skills/openseo-axi/SKILL.md', () => {
    const raw = fs.readFileSync(path.join(skillsDir, 'openseo-axi', 'SKILL.md'), 'utf8');
    const body = raw.replace(/^---[\s\S]*?---/, '');
    for (const cmd of COMMAND_NAMES) {
      expect(body).toMatch(new RegExp(`openseo-axi\\s+${cmd}\\b`));
    }
  });
});
