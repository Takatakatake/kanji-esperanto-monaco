// Apply only the approved stafilokok shortening; retain all other reviewed entries.
// Usage: node tools/update-stafilokok-assignment-20261017.mjs <sidecar.tsv> [all.json]
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const [,, sidecar, output = './all.json'] = process.argv;
if (!sidecar) throw new Error('Provide the reviewed _identifier_sidecar.tsv');
const toolDir = path.dirname(fileURLToPath(import.meta.url));
const manifest = JSON.parse(await fs.readFile(path.join(toolDir, '../data/stafilokok-assignment-20261017.json'), 'utf8'));
const sha = value => crypto.createHash('sha256').update(value).digest('hex');
if (sha(await fs.readFile(sidecar)) !== manifest.canonical_sidecar_sha256) {
  throw new Error('Unreviewed sidecar SHA256; stop before changing the dictionary.');
}
const current = JSON.parse(await fs.readFile(output, 'utf8'));
const unchanged = JSON.stringify(current.items.filter(item => item.sourceRoot !== 'stafilokok'));
if (sha(unchanged) !== manifest.unrelated_items_sha256) {
  throw new Error('Unrelated reviewed items differ from the pinned baseline.');
}
const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'monaco-stafilokok-20261017-'));
const candidatePath = path.join(temp, 'candidate.json');
try {
  execFileSync(process.execPath, [path.join(toolDir, 'kanji-assignments-tsv-to-all.mjs'), sidecar, candidatePath], { stdio: 'pipe' });
  const candidate = JSON.parse(await fs.readFile(candidatePath, 'utf8'));
  const oldRows = current.items.filter(item => item.sourceRoot === 'stafilokok');
  const newRows = candidate.items.filter(item => item.sourceRoot === 'stafilokok');
  if (oldRows.length !== 1 || newRows.length !== 1) throw new Error('Unexpected stafilokok item count');
  const before = oldRows[0], after = newRows[0];
  if (![manifest.old, manifest.current].includes(before.body) || after.body !== manifest.current) {
    throw new Error('Unexpected stafilokok assignment; stop for review');
  }
  for (const field of ['prefix', 'sourceRoot', 'type', 'priority', 'frequency', 'base']) {
    if (before[field] !== after[field]) throw new Error(`Unexpected ${field} change for stafilokok`);
  }
  current.items = current.items.map(item => item.sourceRoot === 'stafilokok' ? after : item);
  const bodies = new Map();
  for (const item of current.items) {
    const owner = bodies.get(item.body);
    if (owner && owner !== item.sourceRoot) throw new Error(`Ambiguous body ${item.body}: ${owner}/${item.sourceRoot}`);
    bodies.set(item.body, item.sourceRoot);
  }
  if (sha(JSON.stringify(current.items.filter(item => item.sourceRoot !== 'stafilokok'))) !== manifest.unrelated_items_sha256) {
    throw new Error('Unrelated item/order changed');
  }
  await fs.writeFile(output, JSON.stringify(current, null, 2), 'utf8');
  console.log('Updated stafilokok=葡球菌; unrelated entries and relative order preserved.');
} finally {
  await fs.rm(candidatePath, { force: true });
  await fs.rmdir(temp);
}
