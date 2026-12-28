import {currentBody, currentOwner, restoredOwner} from './current-readings.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const load = async name => JSON.parse(await fs.readFile(new URL(name, import.meta.url), 'utf8'));
const forward = (await load('../all.json')).items;
const reverse = (await load('../data/reverse.json')).items;
const manifest = await load('../data/particles-poaceae-20261219.json');
const inverse = body => reverse.filter(item => item.body === body).map(item => item.root);
const item = (sourceRoot, body) => ({sourceRoot, prefix: sourceRoot, body});
assert.equal(Object.keys(manifest.changes).length, 27);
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
  assert.deepEqual(forward.filter(x => x.body === body).map(x => x.sourceRoot), [restoredOwner(body)].filter(Boolean));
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
assert.deepEqual(inverse('中子'), [currentOwner('中子', 'mezon')]);
assert.deepEqual(inverse('中子ᴼ'), [currentOwner('中子ᴼ', 'mezon')]);
assert.deepEqual(inverse('中子ᴺ'), [currentOwner('中子ᴺ', 'neu^tron')]);
assert.deepEqual(inverse('中ᴺᴱ子ᴼ'), [currentOwner('中ᴺᴱ子ᴼ', 'neu^tron')]);
assert.deepEqual(inverse('声子'), [currentOwner('声子', 'fonon')]);
assert.deepEqual(inverse('声ᶠᴼ子ᴼ'), [currentOwner('声ᶠᴼ子ᴼ', 'fonon')]);
assert.deepEqual(inverse('核子'), [currentOwner('核子', 'nukleon')]);
assert.deepEqual(inverse('核ᴺ子ᴼ'), [currentOwner('核ᴺ子ᴼ', 'nukleon')]);
assert.deepEqual(inverse('愚ᴵ主义'), [currentOwner('愚ᴵ主义', 'idiotism')]);
assert.deepEqual(inverse('习语'), [currentOwner('习语', 'idiotism')]);
assert.deepEqual(inverse('鸟ᴷᴿ'), [currentOwner('鸟ᴷᴿ', 'krek')]);
assert.deepEqual(inverse('鸭ᴷᴷ'), [currentOwner('鸭ᴷᴷ', 'krek')]);
