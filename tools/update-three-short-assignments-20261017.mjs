// Apply only the reviewed three shortenings and the anĉ identifier base move.
// Usage: node tools/update-three-short-assignments-20261017.mjs <sidecar.tsv> [all.json]
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const [,, sidecar, output = './all.json'] = process.argv;
if (!sidecar) throw new Error('Provide the reviewed _identifier_sidecar.tsv');
const toolDir = path.dirname(fileURLToPath(import.meta.url));
const manifest = JSON.parse(await fs.readFile(path.join(toolDir, '../data/three-short-assignments-20261017.json'), 'utf8'));
const sha = value => crypto.createHash('sha256').update(value).digest('hex');
const generator = path.join(toolDir, 'kanji-assignments-tsv-to-all.mjs');
if (sha(await fs.readFile(sidecar)) !== manifest.canonical_sidecar_sha256 ||
    sha(await fs.readFile(generator)) !== manifest.generator_sha256) throw new Error('Unreviewed source/generator SHA256');
const expected = { risort: ['弹簧', '簧'], 'anc^': ['簧', '簧ᴬ'], lantern: ['灯笼', '灯ᴸᴺ'], lubrik: ['润滑', '滑ᴸ'] };
if (JSON.stringify(manifest.changes) !== JSON.stringify(expected)) throw new Error('Unexpected review scope');
const target = item => Object.hasOwn(expected, item.sourceRoot);
const current = JSON.parse(await fs.readFile(output, 'utf8'));
if (current.items.length !== manifest.current_item_count ||
    sha(JSON.stringify(current.items.filter(item => !target(item)))) !== manifest.unrelated_items_sha256) {
  throw new Error('Unrelated reviewed items/count differ from pinned baseline');
}
const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'monaco-three-short-20261017-'));
const candidatePath = path.join(temp, 'candidate.json');
try {
  execFileSync(process.execPath, [generator, sidecar, candidatePath], { stdio: 'pipe' });
  const candidate = JSON.parse(await fs.readFile(candidatePath, 'utf8'));
  const replacements = new Map();
  for (const [root, [oldBody, newBody]] of Object.entries(expected)) {
    const olds = current.items.filter(item => item.sourceRoot === root);
    const news = candidate.items.filter(item => item.sourceRoot === root);
    if (olds.length !== 1 || news.length !== 1) throw new Error(`Unexpected ${root} count`);
    const before = olds[0], after = news[0];
    if (![oldBody, newBody].includes(before.body) || after.body !== newBody) throw new Error(`Unexpected ${root} display`);
    const oldPin = manifest.baseline_target_items[root], newPin = manifest.expected_target_items[root];
    if (![JSON.stringify(oldPin), JSON.stringify(newPin)].includes(JSON.stringify(before)) ||
        JSON.stringify(after) !== JSON.stringify(newPin)) throw new Error(`Unreviewed ${root} metadata`);
    for (const field of ['prefix', 'sourceRoot', 'type', 'frequency']) {
      if (oldPin[field] !== after[field]) throw new Error(`Unexpected ${field} change for ${root}`);
    }
    if (after.base !== (root === 'risort')) throw new Error(`Unexpected base flag for ${root}`);
    replacements.set(root, after);
  }
  current.items = current.items.map(item => replacements.get(item.sourceRoot) || item);
  const bodies = new Map();
  for (const item of current.items) {
    const key = item.body.normalize('NFC'), owner = bodies.get(key);
    if (owner && owner !== item.sourceRoot) throw new Error(`Ambiguous body ${key}: ${owner}/${item.sourceRoot}`);
    bodies.set(key, item.sourceRoot);
  }
  if (sha(JSON.stringify(current.items.filter(item => !target(item)))) !== manifest.unrelated_items_sha256) throw new Error('Unrelated item/order changed');
  await fs.writeFile(output, JSON.stringify(current, null, 2), 'utf8');
  console.log('Updated four reviewed displays; anĉ old bare form requires its explicit old profile.');
} finally {
  await fs.rm(candidatePath, { force: true });
  await fs.rmdir(temp);
}
