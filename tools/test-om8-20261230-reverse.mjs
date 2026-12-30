import {currentOwner} from './current-readings.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const load = async name => JSON.parse(await fs.readFile(new URL(name, import.meta.url), 'utf8'));
const forward = (await load('../all.json')).items;
const reverse = (await load('../data/reverse.json')).items;
const manifest = await load('../data/om8-20261230.json');
const inverse = body => reverse.filter(item => item.body === body).map(item => item.root);
const item = (sourceRoot, body) => ({sourceRoot, prefix: sourceRoot, body});
assert.deepEqual(manifest.restored, []);
assert.equal(Object.keys(manifest.changes).length, 8);
for (const [root, {current}] of Object.entries(manifest.changes)) {
  assert.deepEqual(forward.filter(x => x.sourceRoot === root && x.type !== 'sep').map(x => x.body), [current]);
  assert.deepEqual(inverse(current), [root]);
}
for (const [key, root] of Object.entries({...manifest.safe_reverse_aliases, ...manifest.previous_aliases})) {
  assert.deepEqual(inverse(key), [currentOwner(key, root)]);

  const custom = buildReverseItems([item(root, 'custom')]);
  assert.deepEqual(custom.map(row => row.body), ['custom']);
  assert.throws(() => buildReverseItems([item(root, manifest.changes[root].current), item('another', key)]), /conflicts/);
}

assert.equal(Object.keys(manifest.safe_reverse_aliases).length, 5);
assert.deepEqual(manifest.previous_aliases, {});
assert.deepEqual(manifest.reassigned, {"草ᴴᴾ": {"previous": "hipurid", "current": "hesperid"}, "草ᴴᴰ": {"previous": "hesperid", "current": "hidrastid"}, "草ᴴᴵ": {"previous": "hidrastid", "current": "hidrokarit"}, "草ᴴᴼ": {"previous": "hidrokarit", "current": "hormin"}});
assert.deepEqual(manifest.linked_reverse_forms, {});
for (const [body, root] of Object.entries({"瘤": "veruk", "瘤ᴼ": "onk", "瘤ᵀ": "tumor", "瘤ᴼᴹ": "om", "马ᴴ尾": "hipurid", "禾ᴴᴿ": "hordelim", "草ˢᴼ": "saponari", "草ˢᵀᴿ": "stratiot", "草ˢᵀᴿᴱ": "strelici", "菊": "krizantem", "菊ᶜ": "centau^re", "菊ᶜᴺ": "cinerari", "菊ᶜᴿ": "cirsi"})) {
  assert.deepEqual(inverse(body), [currentOwner(body, root)]);
}
for (const [body, entry] of Object.entries(manifest.reassigned)) {
  assert.deepEqual(inverse(body), [entry.current]);
}
assert.deepEqual(inverse('皂草'), ['saponari']);
assert.deepEqual(inverse('皂'), ['sap']);
assert.deepEqual(inverse('草'), ['herb']);
assert.deepEqual(manifest.composite_readings['皂草'], {current:'saponari', legacy:'sapherb', parts:['sap','herb']});
