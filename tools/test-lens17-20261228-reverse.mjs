import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const load = async name => JSON.parse(await fs.readFile(new URL(name, import.meta.url), 'utf8'));
const forward = (await load('../all.json')).items;
const reverse = (await load('../data/reverse.json')).items;
const manifest = await load('../data/lens17-20261228.json');
const inverse = body => reverse.filter(item => item.body === body).map(item => item.root);
const item = (sourceRoot, body) => ({sourceRoot, prefix: sourceRoot, body});
assert.deepEqual(manifest.restored, []);
assert.equal(Object.keys(manifest.changes).length, 17);
for (const [root, {current}] of Object.entries(manifest.changes)) {
  assert.deepEqual(forward.filter(x => x.sourceRoot === root && x.type !== 'sep').map(x => x.body), [current]);
  assert.deepEqual(inverse(current), [root]);
}
for (const [key, root] of Object.entries({...manifest.safe_reverse_aliases, ...manifest.previous_aliases})) {
  assert.deepEqual(inverse(key), [root]);
  const custom = buildReverseItems([item(root, 'custom')]);
  assert.deepEqual(custom.map(row => row.body), ['custom']);
  assert.throws(() => buildReverseItems([item(root, manifest.changes[root].current), item('another', key)]), /conflicts/);
}
for (const [root, body] of Object.entries(manifest.retained)) {
  assert.deepEqual(inverse(body), [root]);
}
for (const body of Object.keys(manifest.safe_reverse_aliases)) {
  assert.ok(!forward.some(x => x.body === body));
}
assert.deepEqual(manifest.changes, {
  'radiofoni': {old: '射ᴿ声ᶠᴼᴿᴵ', current: '射ᴿ声ᶠᴼi'},
  'stereofoni': {old: '立体声ᶠᴼˢᴵ', current: '立体声ᶠᴼi'},
  'endoskopi': {old: '内ᴱᴰ镜ˢᴷᴱᴵ', current: '内ᴱᴰ镜ˢᴷi'},
  'mikroskopi': {old: '微镜ˢᴷᴹᴵ', current: '微镜ˢᴷi'},
  'bronkoskopi': {old: '支ᴮ镜ˢᴷᴮᴵ', current: '支ᴮ镜ˢᴷi'},
  'ezofagoskopi': {old: '食管镜ˢᴷᴱᴵ', current: '食管镜ˢᴷi'},
  'faringoskopi': {old: '咽镜ˢᴷᶠᴵ', current: '咽镜ˢᴷi'},
  'gastroskopi': {old: '胃ᴳ镜ˢᴷᴳᴵ', current: '胃ᴳ镜ˢᴷi'},
  'oftalmoskopi': {old: '目ᴼᶠ镜ˢᴷᴼᴵ', current: '目ᴼᶠ镜ˢᴷi'},
  'otoskopi': {old: '耳ᴼᵀ镜ˢᴷᴼᴵ', current: '耳ᴼᵀ镜ˢᴷi'},
  'rektumoskopi': {old: '直肠镜ˢᴷᴿᴵ', current: '直肠镜ˢᴷi'},
  'spektroskopi': {old: '谱镜ˢᴷˢᴵ', current: '谱镜ˢᴷi'},
  'stereoskopi': {old: '立体镜ˢᴷˢᴵ', current: '立体镜ˢᴷi'},
  'stomatoskopi': {old: '口ˢ镜ˢᴷˢᴵ', current: '口ˢ镜ˢᴷi'},
  'stroboskopi': {old: '闪ˢ镜ˢᴷˢᴵ', current: '闪ˢ镜ˢᴷi'},
  'hiperestezi': {old: '超感ᴱᴴᴵ', current: '超感ᴱi'},
  'ekvizet': {old: '问荆', current: '马ᴱ尾'},
});

for (const [root, {current}] of Object.entries(manifest.changes)) {
  if (root === 'ekvizet') continue;
  assert.ok(root.endsWith('i') && current.endsWith('i'));
  const base = root.slice(0, -1);
  const [entry] = forward.filter(item => item.sourceRoot === base && item.type !== 'sep');
  assert.equal(entry.body + 'i', current);
  assert.deepEqual(inverse(entry.body), [base]);
}
assert.deepEqual(inverse('马ᴱ尾'), ['ekvizet']);
assert.deepEqual(inverse('马ᴱ'), ['ekv']);
assert.deepEqual(inverse('马'), ['ĉeval']);
assert.deepEqual(inverse('尾'), ['vost']);
assert.deepEqual(inverse('马尾'), []);
assert.deepEqual(inverse('器ᴼ化'), ['organizaci']);
assert.deepEqual(inverse('菌根'), ['mikoriz']);
assert.deepEqual(inverse('菌ᴹᶻ'), ['mikoriz']);
