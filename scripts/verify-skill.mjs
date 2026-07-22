import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(scriptDir, '..');
const skillRoot = path.join(root, 'skills', 'cts-ui');
const requiredFiles = [
  path.join(skillRoot, 'SKILL.md'),
  path.join(skillRoot, 'references', 'docs', 'cts-ui', 'installation.md'),
  path.join(skillRoot, 'references', 'docs', 'cts-ui', 'quickstart.md'),
  path.join(skillRoot, 'references', 'docs', 'cts-ui', 'components', 'cts-table.md')
];

const failures = [];
const markdownFiles = [];

function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isSymbolicLink()) {
      failures.push(`Soft links are not allowed: ${path.relative(root, file)}`);
    } else if (entry.isDirectory()) {
      walk(file);
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      markdownFiles.push(file);
    }
  }
}

for (const file of requiredFiles) {
  if (!fs.existsSync(file)) failures.push(`Missing required file: ${path.relative(root, file)}`);
}

if (!failures.length) walk(skillRoot);

const skillFile = path.join(skillRoot, 'SKILL.md');
if (fs.existsSync(skillFile)) {
  const skill = fs.readFileSync(skillFile, 'utf8');
  if (!/^---\n[\s\S]*?^name:\s*cts-ui\s*$/m.test(skill) || !/^description:\s*.+$/m.test(skill)) {
    failures.push('SKILL.md must have name and description in YAML frontmatter.');
  }
}

for (const file of markdownFiles) {
  const content = fs.readFileSync(file, 'utf8');
  if ((content.match(/^```/gm) || []).length % 2) {
    failures.push(`Unclosed code fence: ${path.relative(root, file)}`);
  }
  for (const match of content.matchAll(/\]\(([^)#]+\.md)(?:#[^)]+)?\)/g)) {
    const target = path.resolve(path.dirname(file), match[1]);
    if (!fs.existsSync(target)) {
      failures.push(`Broken Markdown link: ${path.relative(root, file)} -> ${match[1]}`);
    }
  }
}

if (failures.length) {
  console.error(failures.join('\n'));
  process.exit(1);
}

console.log(`Verified cts-ui skill: ${markdownFiles.length} Markdown files, no soft links, no broken local links.`);
