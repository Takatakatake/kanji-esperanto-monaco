import {currentBody, currentOwner, restoredOwner} from './current-readings.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const load = async name => JSON.parse(await fs.readFile(new URL(name, import.meta.url), 'utf8'));
const forward = (await load('../all.json')).items;
const reverse = (await load('../data/reverse.json')).items;
const manifest = await load('../data/aviation-six-20261218.json');
const inverse = body => reverse.filter(item => item.body === body).map(item => item.root);
const item = (sourceRoot, body) => ({sourceRoot, prefix: sourceRoot, body});
assert.equal(Object.keys(manifest.changes).length, 6);
for (const [root, {current}] of Object.entries(manifest.changes)) {
  assert.deepEqual(forward.filter(x => x.sourceRoot === root && x.type !== 'sep').map(x => x.body), [currentBody(root, current)]);
  assert.deepEqual(inverse(current), [currentOwner(current, root)]);
}
for (const [key, root] of Object.entries({...manifest.safe_reverse_aliases, ...manifest.linked_reverse_forms})) {
  assert.deepEqual(inverse(key), [currentOwner(key, root)]);
  const custom = buildReverseItems([item(root, 'custom')]);
  assert.deepEqual(custom.map(row => row.body), ['custom']);
  assert.throws(() => buildReverseItems([item(root, manifest.changes[root].current), item('another', key)]), /conflicts/);
}
for (const [root, body] of Object.entries(manifest.retained)) {
  assert.deepEqual(inverse(body), [currentOwner(body, root)]);
}
for (const body of Object.keys({...manifest.safe_reverse_aliases, ...manifest.linked_reverse_forms})) {
  assert.deepEqual(forward.filter(x => x.body === body).map(x => x.sourceRoot), [restoredOwner(body)].filter(Boolean));
}
for (const [body, root] of Object.entries({
  '航ᴺᵁ̆': 'nau^tik', '指ᴵᵀ': 'indikator', '甲ᴹᴱ': 'met', '野鸡ᴾ': 'poliplektr',
  '野鸡ᵀ': 'tetra', '反ᴬ质子子ᴼ': 'antiproton', '热ᵀ电子ᴼ': 'termoelektron'
})) assert.deepEqual(inverse(body), [currentOwner(body, root)]);
assert.deepEqual(inverse('野鸡ᵀᴺ'), []);
