import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { buildReverseItems, buildBundledReverseItems, parseBundledSenseOption } from './generate-reverse-index.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = JSON.parse(await fs.readFile(path.join(root, 'all.json'), 'utf8'));
const tablePath = path.join(root, 'data/explicit-occurrence-senses.json');
const table = JSON.parse(await fs.readFile(tablePath, 'utf8'));
const before = JSON.stringify(source);
const plain = buildReverseItems(source.items);
const bundled = buildBundledReverseItems(source.items, table);
const byBody = rows => new Map(rows.map(row => [row.body, row]));
const oldMap = byBody(plain), newMap = byBody(bundled);
assert.equal(oldMap.size, plain.length);
assert.equal(newMap.size, bundled.length);
const bundledOnly = new Set(['红尾者', '嘴ᴿ', '唾ˢᴵ', '柑ᶜᴵ', '瘤ᴼᴹ', '鸟ᴼo嘴', '唾o生ᴳ', '嘴o头ᶜ', '唾ore', '柑al', 'papil瘤', '脂ᴸᴵ', '脂o解ᴸ', '脂o蛋白', '脂az', '软玉', '软玉ᴺ', '异ᴵ丙基', '等ᴵ丙基', '异丙基', '等丙基', '反ᴬ中ᴺᴱ子ᴼ', '反ᴬ中子ᴺ', '反ᴬ质ᴹ', '反ᴬᴺ质ᴹ', '反ᴬᴺ中ᴺᴱ子ᴼ', '麻黄碱ᴵ', '伪ᴾ麻黄碱ᴵ', '无ᴬn气o生ᴮᴵ', '压ᴹᴺo计ᴹ', '鼻ᴿo角', 'a气候化', '蚁i盐ᴬ', '蚁i基ᴵ', '三角o计ᴹᵀ', '菌ᴮo吞', '吞o胞ᶜᴵ', '人ᴬo吞', 'aceton尿ᵁᴿ', 'hemoglobin尿ᵁᴿ', 'aceton尿', 'hemoglobin尿']);
assert.equal(oldMap.get('三角').root, 'trigon');

assert.equal(newMap.get('红尾').root, 'fenikur');
assert.equal(newMap.get('红尾者').root, 'ruĝvostul');
assert.equal(newMap.has('三角'), false);
assert.equal(newMap.get('三角o计ᴹᵀ').root, 'trigonometri');
assert.equal(bundled.length, plain.length - 1 + bundledOnly.size);
assert.deepEqual(bundled.filter(row => !bundledOnly.has(row.body)), plain.filter(row => row.body !== '三角'));
for (const body of bundledOnly) {
  assert.ok(newMap.has(body));
  assert.ok(!oldMap.has(body));
}
assert.equal(newMap.get('软玉ᴺ').root, 'nefrit');
assert.equal(newMap.get('软玉ᴺ').insertText, 'nefrit');
assert.equal(newMap.get('软玉ᴺ').type, 'explicit-sense-reverse-only');
assert.deepEqual(newMap.get('肾ᴺ炎ᵀ'), oldMap.get('肾ᴺ炎ᵀ'));
assert.equal(newMap.get('肾ᴺ炎ᵀ').root, 'nefrit');
assert.equal(newMap.get('招').root, 'invit');
assert.equal(newMap.get('邀').root, 'invit');
assert.equal(newMap.get('软玉').root, 'nefrit');
assert.equal(oldMap.has('软玉ᴺ'), false);
assert.equal(JSON.stringify(source), before);
assert.equal(source.items.some(row => row.body === '软玉ᴺ'), false);

// Ordinary/custom sources never read the adjacent bundled table implicitly.
const custom = [{ prefix: 'nefrit', sourceRoot: 'nefrit', body: '肾ᴺ炎ᵀ' }];
assert.deepEqual(buildReverseItems(custom).map(row => row.body), ['肾ᴺ炎ᵀ']);
assert.deepEqual(buildReverseItems([]), []);
assert.equal(buildReverseItems([{ prefix: 'custom', body: '软玉ᴺ' }])[0].root, 'custom');
assert.deepEqual(parseBundledSenseOption(['input.json', 'output.json']), {
  positional: ['input.json', 'output.json'], sensesPath: null
});
assert.throws(() => parseBundledSenseOption(['--bundled-senses']), /exactly once/);
assert.throws(() => parseBundledSenseOption(['--bundled-senses', 'a', '--bundled-senses', 'b']), /exactly once/);
assert.throws(() => parseBundledSenseOption(['--other']), /Unknown option/);

for (const edit of [
  row => { row.edition = 'legacy'; },
  row => { row.selection = 'automatic'; },
  row => { row.display = '软玉ᴺ'; },
  row => { row.root = 'molgem'; },
  row => { row.default_display = '软玉ᴺ'; },
  row => { row.reserved_bare = '玉'; }
]) {
  const changed = structuredClone(table);
  edit(changed.senses[0]);
  assert.throws(() => buildBundledReverseItems(source.items, changed), /Unreviewed/);
}
assert.throws(() => buildBundledReverseItems(source.items, { ...table, senses: [] }), /reviewed bundled/);
assert.throws(() => buildBundledReverseItems(source.items, { ...table, senses: [...table.senses, ...table.senses] }), /reviewed bundled/);
for (const body of ['软玉', '软玉ᴺ']) {
  assert.throws(() => buildBundledReverseItems([...source.items, { prefix: 'custom', sourceRoot: 'custom', body }], table), /conflicts/);
}
assert.throws(() => buildBundledReverseItems(custom, table), /bundled mol/);
for (const owner of ['nefrit', 'mol', 'gem']) {
  assert.throws(() => buildBundledReverseItems(source.items.filter(row => row.sourceRoot !== owner), table), /default assignment/);
}

// Exercise the actual CLI with and without explicit opt-in, rather than testing
// only the exported helper. This file creates no files in the repository.
const temp = await fs.mkdtemp(path.join(os.tmpdir(), 'monaco-explicit-reverse-'));
try {
  const input = path.join(temp, 'custom.json');
  const output = path.join(temp, 'custom-reverse.json');
  await fs.writeFile(input, JSON.stringify({ items: custom }));
  await fs.copyFile(tablePath, path.join(temp, 'explicit-occurrence-senses.json'));
  const cli = path.join(root, 'tools/generate-reverse-index.mjs');
  execFileSync(process.execPath, [cli, input, output], { cwd: temp });
  const got = JSON.parse(await fs.readFile(output, 'utf8'));
  assert.deepEqual(got.items, buildReverseItems(custom));
  execFileSync(process.execPath, [cli, path.join(root, 'all.json'), output, '--bundled-senses', tablePath], { cwd: temp });
  const selected = JSON.parse(await fs.readFile(output, 'utf8'));
  assert.deepEqual(selected.items, bundled);
  assert.equal(selected.meta.dictionaryItemCount, source.items.length);
} finally {
  // Only this freshly-created, verified temp directory is removed.
  assert.equal(path.dirname(temp), path.resolve(os.tmpdir()));
  assert.equal(path.basename(temp).startsWith('monaco-explicit-reverse-'), true);
  await fs.rm(temp, { recursive: true });
}

console.log(`PASS: ${plain.length} ordinary reverse entries and ${bundledOnly.size} bundled readings checked`);
