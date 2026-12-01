// Apply only four approved root assignments to the reviewed merged dictionary.
// Usage: node tools/update-four-shared-assignments-20261017.mjs <sidecar.tsv> [all.json]
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const [,, sidecar, output = './all.json'] = process.argv;
if (!sidecar) throw new Error('Provide the reviewed _identifier_sidecar.tsv');
const toolDir = path.dirname(fileURLToPath(import.meta.url));
const manifest = JSON.parse(await fs.readFile(path.join(toolDir, '../data/four-shared-assignments-20261017.json'), 'utf8'));
const sha = value => crypto.createHash('sha256').update(value).digest('hex');
if (sha(await fs.readFile(sidecar)) !== manifest.canonical_sidecar_sha256) {
  throw new Error('Unreviewed sidecar SHA256; stop before changing the dictionary.');
}
const expected = { psitak: ['鹦鹉', '鹦ᴾˢ'], uv: ['葡萄', '葡ᵁ'], limon: ['柠檬', '柠'], limonad: ['柠檬水', '柠水'] };
if (JSON.stringify(manifest.changes) !== JSON.stringify(expected)) throw new Error('Unexpected review scope');
const target = item => Object.hasOwn(expected, item.sourceRoot);
const current = JSON.parse(await fs.readFile(output, 'utf8'));
if (current.items.length !== manifest.current_item_count ||
    sha(JSON.stringify(current.items.filter(item => !target(item)))) !== manifest.unrelated_items_sha256) {
  throw new Error('Unrelated reviewed items/count differ from the pinned baseline.');
}
const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'monaco-four-shared-20261017-'));
const candidatePath = path.join(temp, 'candidate.json');
try {
  execFileSync(process.execPath, [path.join(toolDir, 'kanji-assignments-tsv-to-all.mjs'), sidecar, candidatePath], { stdio: 'pipe' });
  const candidate = JSON.parse(await fs.readFile(candidatePath, 'utf8'));
  const replacements = new Map();
  for (const [root, [oldBody, newBody]] of Object.entries(expected)) {
    const olds = current.items.filter(item => item.sourceRoot === root);
    const news = candidate.items.filter(item => item.sourceRoot === root);
    if (olds.length !== 1 || news.length !== 1) throw new Error(`Unexpected ${root} item count`);
    const before = olds[0], after = news[0];
    if (![oldBody, newBody].includes(before.body) || after.body !== newBody) throw new Error(`Unexpected ${root} assignment`);
    for (const field of ['prefix', 'sourceRoot', 'type', 'priority', 'frequency']) {
      if (before[field] !== after[field]) throw new Error(`Unexpected ${field} change for ${root}`);
    }
    // uv/psitak acquire their reviewed identifiers; their base flags change with them.
    if (after.base !== (root === 'limon' || root === 'limonad')) throw new Error(`Unexpected ${root} base flag`);
    replacements.set(root, after);
  }
  current.items = current.items.map(item => replacements.get(item.sourceRoot) || item);
  const bodies = new Map();
  for (const item of current.items) {
    const key = item.body.normalize('NFC');
    const owner = bodies.get(key);
    if (owner && owner !== item.sourceRoot) throw new Error(`Ambiguous body ${key}: ${owner}/${item.sourceRoot}`);
    bodies.set(key, item.sourceRoot);
  }
  if (sha(JSON.stringify(current.items.filter(item => !target(item)))) !== manifest.unrelated_items_sha256) {
    throw new Error('Unrelated item/order changed');
  }
  await fs.writeFile(output, JSON.stringify(current, null, 2), 'utf8');
  console.log('Updated psitak, uv, limon and limonad; other reviewed entries and order preserved.');
} finally {
  await fs.rm(candidatePath, { force: true });
  await fs.rmdir(temp);
}
