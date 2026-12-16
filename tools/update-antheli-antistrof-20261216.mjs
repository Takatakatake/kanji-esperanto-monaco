// Update this bundled release from the reviewed assignment sidecar.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const [sidecar, output = './all.json'] = process.argv.slice(2);
if (!sidecar) throw new Error('Provide the approved _identifier_sidecar.tsv');
const tools = path.dirname(fileURLToPath(import.meta.url));
const manifest = JSON.parse(await fs.readFile(path.join(tools, '../data/antheli-antistrof-20261216.json'), 'utf8'));
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
assert.equal(hash(await fs.readFile(sidecar)), manifest.canonical_sidecar_sha256);
const original = await fs.readFile(output, 'utf8');
if (hash(original) !== manifest.current_monaco_sha256) {
  assert.equal(hash(original), manifest.baseline_monaco_sha256, 'Unexpected starting dictionary');
  const temporary = await fs.mkdtemp(path.join(os.tmpdir(), 'antheli-antistrof-20261216-'));
  const generatedPath = path.join(temporary, 'generated.json');
  const canonicalSource = path.join(temporary, '_identifier_sidecar.tsv');
  try {
    // The generator includes the input filename in the displayed source reference.
    await fs.copyFile(sidecar, canonicalSource);
    execFileSync(process.execPath, [path.join(tools, 'kanji-assignments-tsv-to-all.mjs'), canonicalSource, generatedPath]);
    const generated = JSON.parse(await fs.readFile(generatedPath, 'utf8'));
    const byRoot = new Map(generated.items.map(item => [item.sourceRoot, item]));
    const bundle = JSON.parse(original);
    for (const item of bundle.items) {
      const change = manifest.changes[item.sourceRoot];
      if (change) {
        const replacement = byRoot.get(item.sourceRoot);
        assert.equal(item.body, change.old);
        assert.equal(replacement.body, change.current);
        for (const field of ['prefix', 'sourceRoot', 'priority', 'type', 'frequency', 'sourceLine']) {
          assert.equal(item[field], replacement[field], field);
        }
        Object.assign(item, replacement);
      } else if (Object.hasOwn(manifest.group_counts, item.kanji) && item.documentation.includes('\nグループ数: ')) {
        const [canonicalBefore, after] = manifest.group_counts[item.kanji];
        const before = manifest.prior_displayed_group_counts[item.sourceRoot] ?? canonicalBefore;
        const countLine = count => '\nグループ数: ' + count + '\n';
        assert.ok(item.documentation.includes(countLine(before)), item.sourceRoot);
        assert.ok(byRoot.get(item.sourceRoot).documentation.includes(countLine(after)), item.sourceRoot);
        item.documentation = item.documentation.replace(countLine(before), countLine(after));
      }
    }
    // Merge the ant contexts into one selectable 反ᴬ.
    const merged = path.join(temporary, 'merged.json');
    await fs.writeFile(merged, JSON.stringify(bundle));
    let updated;
    try {
      execFileSync(process.execPath, [
        path.join(tools, 'merge-homonym-alt.mjs'), merged, path.join(tools, '../data/homonym-alt.tsv'), merged
      ]);
      updated = await fs.readFile(merged, 'utf8');
    } finally {
      await fs.rm(merged, {force: true});
    }
    assert.equal(hash(updated), manifest.current_monaco_sha256, 'Unexpected generated dictionary');
    await fs.writeFile(output, updated);
  } finally {
    await fs.rm(generatedPath, {force: true});
    await fs.rm(canonicalSource, {force: true});
    await fs.rmdir(temporary);
  }
}
