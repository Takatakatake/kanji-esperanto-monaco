import {currentBody, currentOwner, restoredOwner} from './current-readings.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const load = async name => JSON.parse(await fs.readFile(new URL(name, import.meta.url), 'utf8'));
const forward = (await load('../all.json')).items;
const reverse = (await load('../data/reverse.json')).items;
const manifest = await load('../data/raflezi-five-20261224.json');
const inverse = body => reverse.filter(item => item.body === body).map(item => item.root);
const item = (sourceRoot, body) => ({sourceRoot, prefix: sourceRoot, body});
assert.deepEqual(manifest.restored, []);
assert.equal(Object.keys(manifest.changes).length, 5);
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
for (const body of Object.keys(manifest.safe_reverse_aliases)) {
  assert.deepEqual(forward.filter(x => x.body === body).map(x => x.sourceRoot), [restoredOwner(body)].filter(Boolean));
}
assert.deepEqual(manifest.changes, {
  birg: {old: '虾ᴮ', current: '蟹ᴮ'},
  raflezi: {old: '草ᴿᶠ', current: '花ᴿ'},
  kamemor: {old: '草ᴷᴬᴹ', current: '果ᴷᴹ'},
  simfalang: {old: '猴ˢᴹ', current: '猿ˢᶠ'},
  gibon: {old: '猴ᴳ', current: '猿ᴳ'},
});

assert.deepEqual(inverse('果ᴷ'), [currentOwner('果ᴷ', 'konsekvenc')]);
assert.deepEqual(inverse('果ᴷᴿ'), [currentOwner('果ᴷᴿ', 'kurm')]);
assert.deepEqual(inverse('草ᴷᴬ'), [currentOwner('草ᴷᴬ', 'kala')]);
assert.deepEqual(inverse('草ᴷᴬᴹᴾ'), [currentOwner('草ᴷᴬᴹᴾ', 'kampanul')]);
assert.deepEqual(inverse('猴ˢ'), [currentOwner('猴ˢ', 'sajmiri')]);
assert.deepEqual(inverse('草ᴿ'), [currentOwner('草ᴿ', 'rut')]);
