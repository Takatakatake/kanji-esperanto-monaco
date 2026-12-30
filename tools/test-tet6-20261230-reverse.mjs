import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const load = async name => JSON.parse(await fs.readFile(new URL(name, import.meta.url), 'utf8'));
const forward = (await load('../all.json')).items;
const reverse = (await load('../data/reverse.json')).items;
const manifest = await load('../data/tet6-20261230.json');
const inverse = body => reverse.filter(item => item.body === body).map(item => item.root);
const item = (sourceRoot, body) => ({sourceRoot, prefix: sourceRoot, body});
assert.deepEqual(manifest.restored, []);
assert.equal(Object.keys(manifest.changes).length, 6);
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

assert.equal(Object.keys(manifest.safe_reverse_aliases).length, 5);
assert.deepEqual(manifest.previous_aliases, {});
assert.deepEqual(manifest.reassigned, {"木ᴹˢ": {"previous": "malus", "current": "mangostan"}, "木ˢᵀ": {"previous": "strob", "current": "santal"}, "草ᴷᴷ": {"previous": "krokiz", "current": "kalitrik"}, "草ᴷᶻ": {"previous": "kolokazi", "current": "krokiz"}});
assert.deepEqual(manifest.linked_reverse_forms, {});
assert.deepEqual(manifest.composite_readings, {});
for (const [body, root] of Object.entries({"红": "ruĝ", "尾": "vost", "者": "ul", "红尾者": "ruĝvostul", "穿": "tra", "穿ᴾ": "penetr", "透": "diafan", "菊ᶜᴵ": "cinar", "草": "herb", "迷": "zelot", "信": "kred", "乐迷": "meloman", "迷宫": "labirint", "迷幻": "psikedel", "迷ᶻ": "zelot", "鸟ᶠᴺ": "fenikur", "皂树": "sapind", "剑鱼": "ksifi", "草ˢᴼ": "stratiot", "草ˢᵀᴿ": "strelici", "迷信": "superstiĉ", "草ᶜᴳ": "cinoglos", "草ᴷᴺ": "kenopodi", "苹ᴹ": "malus", "松ˢ": "strob", "芋": "kolokazi", "方ᵀ": "tetragon"})) {
  assert.deepEqual(inverse(body), [root]);
}
for (const [body, entry] of Object.entries(manifest.reassigned)) {
  assert.deepEqual(inverse(body), [entry.current]);
}
