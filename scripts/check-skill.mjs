import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const skillsDir = path.join(root, 'skills');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

function fail(msg) {
  console.error(`skill:check FAILED: ${msg}`);
  process.exit(1);
}

// 1. Never allow a root SKILL.md (it shadows skills/ in the skills CLI)
if (fs.existsSync(path.join(root, 'SKILL.md'))) {
  fail('Root SKILL.md exists and would shadow skills/ discovery.');
}

// 2. Discover all skills under skills/
if (!fs.existsSync(skillsDir)) {
  fail('Missing skills/ directory.');
}
const skillDirs = fs
  .readdirSync(skillsDir, { withFileTypes: true })
  .filter((e) => e.isDirectory())
  .map((e) => e.name)
  .sort();

if (!skillDirs.includes(pkg.name)) {
  fail(`Expected main skill directory skills/${pkg.name}/`);
}

for (const name of skillDirs) {
  const skillFile = path.join(skillsDir, name, 'SKILL.md');
  if (!fs.existsSync(skillFile)) {
    fail(`Missing ${path.relative(root, skillFile)}`);
  }
  const raw = fs.readFileSync(skillFile, 'utf8');
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!match) {
    fail(`${name}/SKILL.md is missing valid YAML frontmatter.`);
  }
  let parsed;
  try {
    parsed = YAML.parse(match[1]);
  } catch (err) {
    fail(`${name}/SKILL.md YAML parse error: ${err.message}`);
  }
  if (!parsed || typeof parsed !== 'object') {
    fail(`${name}/SKILL.md frontmatter must be a YAML object.`);
  }
  if (parsed.name !== name) {
    fail(`${name}/SKILL.md frontmatter name "${parsed.name}" does not match directory "${name}".`);
  }
  if (typeof parsed.description !== 'string' || !parsed.description.trim()) {
    fail(`${name}/SKILL.md frontmatter description must be a non-empty string.`);
  }
  if (parsed.description.length > 1024) {
    fail(`${name}/SKILL.md description exceeds 1024 characters (${parsed.description.length}).`);
  }
  const descLine = match[1].split(/\r?\n/).find((l) => l.startsWith('description:'));
  if (!descLine || !/^description:\s*"/.test(descLine)) {
    fail(`${name}/SKILL.md description must be double-quoted on a single line.`);
  }
  const body = match[2];
  if (/\bnpx\s+openseo-axi\b/.test(body)) {
    fail(`${name}/SKILL.md must assume local openseo-axi binary, not npx openseo-axi.`);
  }
}

// 3. Verify main skill documents every top-level command
const indexPath = path.join(root, 'dist', 'index.js');
if (fs.existsSync(indexPath)) {
  const { COMMAND_NAMES } = await import(indexPath);
  const mainBody = fs
    .readFileSync(path.join(skillsDir, pkg.name, 'SKILL.md'), 'utf8')
    .replace(/^---[\s\S]*?---/, '');
  for (const cmd of COMMAND_NAMES) {
    const pattern = new RegExp(`openseo-axi\\s+${cmd}\\b`);
    if (!pattern.test(mainBody)) {
      fail(`Main skill skills/${pkg.name}/SKILL.md does not mention "openseo-axi ${cmd}".`);
    }
  }
} else {
  console.warn('skill:check note: dist/index.js not built yet; skipping COMMAND_NAMES check.');
}

console.log(`skill:check OK (${skillDirs.length} valid skills: ${skillDirs.join(', ')})`);
