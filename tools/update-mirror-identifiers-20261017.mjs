// Apply the reviewed internal-identifier migration, preserving all unrelated items.
// The manifest pins both the canonical sidecar and every before/after root body.
// Usage: node tools/update-mirror-identifiers-20261017.mjs <sidecar.tsv> [all.json]
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const [,, sidecar, output = './all.json'] = process.argv;
if (!sidecar) throw new Error('Provide the reviewed _identifier_sidecar.tsv');
const toolDir = path.dirname(fileURLToPath(import.meta.url));
const manifest = JSON.parse(await fs.readFile(path.join(toolDir, '../data/mirror-identifiers-20261017.json'), 'utf8'));
const sha = value => crypto.createHash('sha256').update(value).digest('hex');
if (sha(await fs.readFile(sidecar)) !== manifest.canonical_sidecar_sha256) {
  throw new Error('Unreviewed sidecar SHA256; stop before changing the dictionary.');
}
const homonyms = path.join(toolDir, '../data/homonym-alt.tsv');
if (sha(await fs.readFile(homonyms)) !== manifest.homonym_alt_sha256) {
  throw new Error('Unreviewed homonym table SHA256; stop before changing the dictionary.');
}
const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'monaco-mirror-identifiers-20261017-'));
const candidatePath = path.join(temp, 'candidate.json');
try {
  execFileSync(process.execPath, [path.join(toolDir, 'kanji-assignments-tsv-to-all.mjs'), sidecar, candidatePath], { stdio: 'pipe' });
  execFileSync(process.execPath, [path.join(toolDir, 'merge-homonym-alt.mjs'), candidatePath, homonyms, candidatePath], { stdio: 'pipe' });
  const candidate = JSON.parse(await fs.readFile(candidatePath, 'utf8'));
  const current = JSON.parse(await fs.readFile(output, 'utf8'));
  const itemKey = item => `${item.sourceRoot}\u0000${item.type}`;
  const changes = new Map(manifest.changes.map(row => [`${row.root}\u0000${row.type}`, row]));
  if (changes.size !== manifest.changes.length) throw new Error('Duplicate manifest root/type');
  const unrelated = JSON.stringify(current.items.filter(item => !changes.has(itemKey(item))));
  if (sha(unrelated) !== manifest.unrelated_items_sha256) {
    throw new Error('Unrelated reviewed items differ from the pinned baseline; do not overwrite them.');
  }
  const replacements = new Map();
  for (const [key, row] of changes) {
    const root = row.root;
    const oldRows = current.items.filter(item => itemKey(item) === key);
    const newRows = candidate.items.filter(item => itemKey(item) === key);
    if (newRows.length !== 1 || oldRows.length > 1 || (row.old_monaco_body !== null && oldRows.length !== 1)) {
      throw new Error(`Unexpected item count for ${root}`);
    }
    if (newRows[0].body !== row.current || (oldRows.length && ![row.old_monaco_body, row.current].includes(oldRows[0].body))) {
      throw new Error(`Unexpected body for ${root}`);
    }
    replacements.set(key, newRows[0]);
  }
  current.items = current.items.map(item => replacements.get(itemKey(item)) || item);
  for (const [key, item] of replacements) {
    if (!current.items.some(existing => itemKey(existing) === key)) current.items.push(item);
  }
  current.meta.itemCount = current.items.length;
  if (JSON.stringify(current.items.filter(item => !changes.has(itemKey(item)))) !== unrelated) {
    throw new Error('Unrelated items or their relative order changed');
  }
  const bodies = new Map();
  for (const item of current.items) {
    const owner = bodies.get(item.body);
    if (owner && owner !== item.sourceRoot) throw new Error(`Ambiguous body ${item.body}: ${owner}/${item.sourceRoot}`);
    bodies.set(item.body, item.sourceRoot);
  }
  await fs.writeFile(output, JSON.stringify(current, null, 2), 'utf8');
  console.log(`Updated ${changes.size} reviewed items; ${current.items.length} total items, unrelated entries/order preserved.`);
} finally {
  await fs.rm(candidatePath, { force: true });
  await fs.rmdir(temp);
}
