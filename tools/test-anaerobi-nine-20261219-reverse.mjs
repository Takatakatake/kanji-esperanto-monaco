import {currentBody, currentOwner} from './current-readings.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const load = async name => JSON.parse(await fs.readFile(new URL(name, import.meta.url), 'utf8'));
const forward = (await load('../all.json')).items;
const reverse = (await load('../data/reverse.json')).items;
const manifest = await load('../data/anaerobi-nine-20261219.json');
const inverse = body => reverse.filter(item => item.body === body).map(item => item.root);
const item = (sourceRoot, body) => ({sourceRoot, prefix: sourceRoot, body});
assert.equal(Object.keys(manifest.changes).length, 9);
for (const [root, {current}] of Object.entries(manifest.changes)) {
  assert.deepEqual(forward.filter(x => x.sourceRoot === root && x.type !== 'sep').map(x => x.body), [currentBody(root, current)]);
  assert.deepEqual(inverse(current), [currentOwner(current, root)]);
}
for (const [key, root] of Object.entries({...manifest.safe_reverse_aliases, ...manifest.previous_aliases})) {
  assert.deepEqual(inverse(key), [currentOwner(key, root)]);
  const custom = buildReverseItems([item(root, 'custom')]);
  assert.deepEqual(custom.map(row => row.body), ['custom']);
  assert.throws(() => buildReverseItems([item(root, manifest.changes[root].current), item('another', key)]), /conflicts/);
}
for (const [root, body] of Object.entries(manifest.retained)) {
  assert.deepEqual(inverse(body), [currentOwner(body, root)]);
}
for (const body of Object.keys({...manifest.safe_reverse_aliases, ...manifest.previous_aliases})) {
  assert.ok(!forward.some(x => x.body === body));
}
for (const [body, root] of Object.entries({
  '航ᴺᵁ̆': 'nau^tik', '指ᴵᵀ': 'indikator', '甲ᴹᴱ': 'met', '野鸡ᴾ': 'poliplektr',
  '野鸡ᵀ': 'tetra', '反ᴬ质子子ᴼ': 'antiproton', '热ᵀ电子ᴼ': 'termoelektron'
})) assert.deepEqual(inverse(body), [currentOwner(body, root)]);
assert.deepEqual(inverse('野鸡ᵀᴺ'), []);
for (const [body, root] of Object.entries({...manifest.protected_ant, ...manifest.linked_reverse_forms})) {
  assert.deepEqual(inverse(body), [currentOwner(body, root)]);
}
assert.deepEqual(inverse('反ᴬᴺ'), [currentOwner('反ᴬᴺ', 'anti')]);
assert.deepEqual(inverse('抗ᴬ'), [currentOwner('抗ᴬ', 'anti')]);
assert.deepEqual(inverse('反ᴬ'), [currentOwner('反ᴬ', 'ant')]);
assert.deepEqual(inverse('抗ᴬᴺ'), [currentOwner('抗ᴬᴺ', 'ant')]);
assert.deepEqual(inverse('反ᴬᴺ生ᴮᴼ素'), [currentOwner('反ᴬᴺ生ᴮᴼ素', 'antibiotik')]);
assert.deepEqual(inverse('抗ᴬ生ᴮᴼ布ᵀᴷ'), [currentOwner('抗ᴬ生ᴮᴼ布ᵀᴷ', 'antibiotik')]);
assert.deepEqual(inverse('无气生'), [currentOwner('无气生', 'anaerobi')]);
assert.deepEqual(inverse('无ᴬ气生ᴮᴵ'), [currentOwner('无ᴬ气生ᴮᴵ', 'anaerobi')]);
assert.deepEqual(inverse('贝ᴬᴿ'), [currentOwner('贝ᴬᴿ', 'arkiteu^t')]);
assert.deepEqual(inverse('鱼ᴬᴿᴷ'), [currentOwner('鱼ᴬᴿᴷ', 'arkiteu^t')]);
assert.deepEqual(inverse('鸟ᴷᴷ'), [currentOwner('鸟ᴷᴷ', 'kokotrau^st')]);
assert.deepEqual(inverse('雀ᴷᴷ'), [currentOwner('雀ᴷᴷ', 'kokotrau^st')]);
assert.deepEqual(inverse('鸟ᴳᴾ'), [currentOwner('鸟ᴳᴾ', 'gip')]);
assert.deepEqual(inverse('鹰ᴳᴾ'), [currentOwner('鹰ᴳᴾ', 'gip')]);
assert.deepEqual(inverse('木ᴮᶠ'), [currentOwner('木ᴮᶠ', 'brunfelsi')]);
assert.deepEqual(inverse('茄ᴮᴿ'), [currentOwner('茄ᴮᴿ', 'brunfelsi')]);
assert.deepEqual(inverse('木ᶜˢ'), [currentOwner('木ᶜˢ', 'cestr')]);
assert.deepEqual(inverse('茄ᶜ'), [currentOwner('茄ᶜ', 'cestr')]);
assert.deepEqual(inverse('陨主义'), [currentOwner('陨主义', 'meteorism')]);
assert.deepEqual(inverse('鼓肠'), [currentOwner('鼓肠', 'meteorism')]);
assert.deepEqual(inverse('刮匙'), [currentOwner('刮匙', 'kuret')]);
assert.deepEqual(inverse('刮勺'), [currentOwner('刮勺', 'kuret')]);
assert.deepEqual(inverse('压计'), [currentOwner('压计', 'manometr')]);
assert.deepEqual(inverse('压ᴹᴺ计ᴹ'), [currentOwner('压ᴹᴺ计ᴹ', 'manometr')]);
