// Apply only the two approved assignment entries from the canonical sidecar.
// Full regeneration can overwrite existing hand-reviewed non-target entries.
// Usage: node tools/update-las-assignment-20261017.mjs <_identifier_sidecar.tsv> [all.json]
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const [,, sidecar, output = './all.json'] = process.argv;
if (!sidecar) throw new Error('Provide the reviewed _identifier_sidecar.tsv');
const toolDir = path.dirname(fileURLToPath(import.meta.url));
const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'monaco-las-20261017-'));
const candidatePath = path.join(temp, 'candidate.json');
const expected = new Map([['las', ['留', '放']], ['emancip', ['放', '放ᴱ']]]);
try {
  execFileSync(process.execPath, [path.join(toolDir, 'kanji-assignments-tsv-to-all.mjs'), sidecar, candidatePath], { stdio: 'pipe' });
  const candidate = JSON.parse(await fs.readFile(candidatePath, 'utf8'));
  const current = JSON.parse(await fs.readFile(output, 'utf8'));
  const unrelatedBefore = JSON.stringify(current.items.filter(item => !expected.has(item.sourceRoot)));
  const replacements = new Map();
  for (const [root, [oldBody, newBody]] of expected) {
    const oldRows = current.items.filter(item => item.sourceRoot === root);
    const newRows = candidate.items.filter(item => item.sourceRoot === root);
    if (oldRows.length !== 1 || newRows.length !== 1) throw new Error(`Expected exactly one item for ${root}`);
    if (![oldBody, newBody].includes(oldRows[0].body) || newRows[0].body !== newBody) {
      throw new Error(`Unexpected assignment for ${root}; stop for review`);
    }
    replacements.set(root, newRows[0]);
  }
  current.items = current.items.map(item => replacements.get(item.sourceRoot) || item);
  if (JSON.stringify(current.items.filter(item => !expected.has(item.sourceRoot))) !== unrelatedBefore) {
    throw new Error('Unrelated items changed');
  }
  await fs.writeFile(output, JSON.stringify(current, null, 2), 'utf8');
  console.log('Updated las=放 and emancip=放ᴱ; all unrelated items and meta preserved.');
} finally {
  await fs.rm(candidatePath, { force: true });
  await fs.rmdir(temp);
}
