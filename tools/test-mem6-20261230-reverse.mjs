import {currentOwner} from './current-readings.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const load = async name => JSON.parse(await fs.readFile(new URL(name, import.meta.url), 'utf8'));
const forward = (await load('../all.json')).items;
const reverse = (await load('../data/reverse.json')).items;
const manifest = await load('../data/mem6-20261230.json');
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

assert.equal(Object.keys(manifest.safe_reverse_aliases).length, 4);
assert.deepEqual(manifest.previous_aliases, {});
assert.deepEqual(manifest.reassigned, {"穿ᴾᴿ": {"previous": "permeabl", "current": "perfor"}, "草ᶜᴺ": {"previous": "cinar", "current": "centau^ri"}, "草ᴹᴾ": {"previous": "menisperm", "current": "melampir"}});
assert.deepEqual(manifest.linked_reverse_forms, {});
assert.deepEqual(manifest.composite_readings, {});
for (const [body, root] of Object.entries({"穿": "tra", "穿ᴾ": "penetr", "透": "diafan", "菊ᶜᴵ": "cinar", "草": "herb", "迷": "superstiĉ", "迷ᶻ": "zelot", "鸟ᶠᴺ": "fenikur", "皂树": "sapind", "剑鱼": "ksifi", "草ˢᴼ": "stratiot", "草ˢᵀᴿ": "strelici"})) {
  assert.deepEqual(inverse(body), [currentOwner(body, root)]);
}
for (const [body, entry] of Object.entries(manifest.reassigned)) {
  assert.deepEqual(inverse(body), [entry.current]);
}
