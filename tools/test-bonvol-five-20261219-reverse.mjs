import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const load = async name => JSON.parse(await fs.readFile(new URL(name, import.meta.url), 'utf8'));
const forward = (await load('../all.json')).items;
const reverse = (await load('../data/reverse.json')).items;
const manifest = await load('../data/bonvol-five-20261219.json');
const inverse = body => reverse.filter(item => item.body === body).map(item => item.root);
const item = (sourceRoot, body) => ({sourceRoot, prefix: sourceRoot, body});
assert.equal(Object.keys(manifest.changes).length, 5);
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
  if (root === 'eu^foni') {
    // A whole-root entry here would read 良ᴱ声ᶠᴼio as eu^foniio.
    assert.equal(body, '良ᴱ声ᶠᴼ');
    assert.deepEqual(inverse(body), []);
    assert.deepEqual(inverse('良ᴱ'), ['eu^']);
    assert.deepEqual(inverse('声ᶠᴼ'), ['fon']);
  } else {
    assert.deepEqual(inverse(body), [root]);
  }
}
for (const body of Object.keys({...manifest.safe_reverse_aliases, ...manifest.previous_aliases})) {
  assert.ok(!forward.some(x => x.body === body));
}
for (const [body, root] of Object.entries({
  '航ᴺᵁ̆': 'nau^tik', '指ᴵᵀ': 'indikator', '甲ᴹᴱ': 'met', '野鸡ᴾ': 'poliplektr',
  '野鸡ᵀ': 'tetra', '反ᴬ质子子ᴼ': 'antiproton', '热ᵀ电子ᴼ': 'termoelektron'
})) assert.deepEqual(inverse(body), [root]);
assert.deepEqual(inverse('野鸡ᵀᴺ'), []);
for (const [body, root] of Object.entries({...manifest.protected_ant, ...manifest.linked_reverse_forms})) {
  assert.deepEqual(inverse(body), [root]);
}
assert.deepEqual(inverse('反ᴬᴺ'), ['anti']);
assert.deepEqual(inverse('抗ᴬ'), ['anti']);
assert.deepEqual(inverse('反ᴬ'), ['ant']);
assert.deepEqual(inverse('抗ᴬᴺ'), ['ant']);
assert.deepEqual(inverse('反ᴬᴺ生ᴮᴼ素'), ['antibiotik']);
assert.deepEqual(inverse('抗ᴬ生ᴮᴼ布ᵀᴷ'), ['antibiotik']);
assert.deepEqual(inverse('无气生'), ['anaerobi']);
assert.deepEqual(inverse('无ᴬ气生ᴮᴵ'), ['anaerobi']);
assert.deepEqual(inverse('贝ᴬᴿ'), ['arkiteu^t']);
assert.deepEqual(inverse('鱼ᴬᴿᴷ'), ['arkiteu^t']);
assert.deepEqual(inverse('鸟ᴷᴷ'), ['kokotrau^st']);
assert.deepEqual(inverse('雀ᴷᴷ'), ['kokotrau^st']);
assert.deepEqual(inverse('鸟ᴳᴾ'), ['gip']);
assert.deepEqual(inverse('鹰ᴳᴾ'), ['gip']);
assert.deepEqual(inverse('木ᴮᶠ'), ['brunfelsi']);
assert.deepEqual(inverse('茄ᴮᴿ'), ['brunfelsi']);
assert.deepEqual(inverse('木ᶜˢ'), ['cestr']);
assert.deepEqual(inverse('茄ᶜ'), ['cestr']);
assert.deepEqual(inverse('陨主义'), ['meteorism']);
assert.deepEqual(inverse('鼓肠'), ['meteorism']);
assert.deepEqual(inverse('刮匙'), ['kuret']);
assert.deepEqual(inverse('刮勺'), ['kuret']);
assert.deepEqual(inverse('压计'), ['manometr']);
assert.deepEqual(inverse('压ᴹᴺ计ᴹ'), ['manometr']);
assert.deepEqual(inverse('无ᴬn气o生ᴮᴵ'), ['anaerobi']);
assert.deepEqual(inverse('愿ᴮ'), ['bonvol']);
assert.deepEqual(inverse('良愿'), ['bonvol']);
assert.deepEqual(inverse('噪ᴷ'), ['kakofoni']);
assert.deepEqual(inverse('劣ᴷ声ᶠᴼ'), ['kakofoni']);
assert.deepEqual(inverse('鸟ˢ̂'), ['s^tern']);
assert.deepEqual(inverse('鸥ˢ̂'), ['s^tern']);
assert.deepEqual(inverse('鸟ᶜᵀ'), ['cirkaet']);
assert.deepEqual(inverse('鹰ᶜᵀ'), ['cirkaet']);
assert.deepEqual(inverse('鸟ᶜᵁ'), ['cirku']);
assert.deepEqual(inverse('鹰ᶜ'), ['cirku']);
