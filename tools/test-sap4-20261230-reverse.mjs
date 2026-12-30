import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const load = async name => JSON.parse(await fs.readFile(new URL(name, import.meta.url), 'utf8'));
const forward = (await load('../all.json')).items;
const reverse = (await load('../data/reverse.json')).items;
const manifest = await load('../data/sap4-20261230.json');
const inverse = body => reverse.filter(item => item.body === body).map(item => item.root);
const item = (sourceRoot, body) => ({sourceRoot, prefix: sourceRoot, body});
assert.deepEqual(manifest.restored, []);
assert.equal(Object.keys(manifest.changes).length, 4);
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

assert.equal(Object.keys(manifest.safe_reverse_aliases).length, 3);
assert.deepEqual(manifest.previous_aliases, {});
assert.deepEqual(manifest.reassigned, {"草ˢᴼ": {"previous": "saponari", "current": "stratiot"}, "草ˢᵀᴿ": {"previous": "stratiot", "current": "strelici"}});
assert.deepEqual(manifest.linked_reverse_forms, {});
assert.deepEqual(manifest.composite_readings, {"皂树": {"current": "sapind", "legacy": "saparb", "parts": ["sap", "arb"]}, "剑鱼": {"current": "ksifi", "legacy": "glavfiŝ", "parts": ["glav", "fiŝ"]}});
for (const [body, root] of Object.entries({"皂草": "saponari", "马ᴴ尾": "hipurid", "草": "herb", "草ˢᵀᴿᴱ": "strelici", "草ᴴᴾ": "hesperid", "草ᴴᴰ": "hidrastid", "草ᴴᴵ": "hidrokarit", "草ᴴᴼ": "hormin", "皂": "sap", "树": "arb", "剑": "glav", "剑ˢ": "spad", "鱼": "fiŝ"})) {
  assert.deepEqual(inverse(body), [root]);
}
for (const [body, entry] of Object.entries(manifest.reassigned)) {
  assert.deepEqual(inverse(body), [entry.current]);
}
