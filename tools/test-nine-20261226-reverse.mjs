import {currentBody, currentOwner, restoredOwner} from './current-readings.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const load = async name => JSON.parse(await fs.readFile(new URL(name, import.meta.url), 'utf8'));
const forward = (await load('../all.json')).items;
const reverse = (await load('../data/reverse.json')).items;
const manifest = await load('../data/nine-20261226.json');
const inverse = body => reverse.filter(item => item.body === body).map(item => item.root);
const item = (sourceRoot, body) => ({sourceRoot, prefix: sourceRoot, body});
assert.deepEqual(manifest.restored, []);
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
for (const body of Object.keys(manifest.safe_reverse_aliases)) {
  assert.deepEqual(forward.filter(x => x.body === body).map(x => x.sourceRoot), [restoredOwner(body)].filter(Boolean));
}
assert.deepEqual(manifest.changes, {
  'guf': {old: '鸟ᴳᶠ', current: '枭ᴳ'},
  'flog': {old: '木ᶠ', current: '棕ᶠᴸ'},
  'biceps': {old: '二头肌', current: '二ᴮ头肌'},
  'diod': {old: '二极管', current: '二ᴰᴵ极管'},
  'mikoz': {old: '菌症', current: '菌ᴹ症ᴼ'},
  'konioz': {old: '尘症', current: '尘症ᴼ'},
  'pneu^monokonioz': {old: '肺ᴾᴺ尘症', current: '肺ᴾᴺ尘症ᴼ'},
  'plural': {old: '复数', current: '复ᴾᴸ'},
  'gnidi': {old: '草ᴳᴺ', current: '木ᴳᴵ'},
});

assert.deepEqual(inverse('复ᴾ'), [currentOwner('复ᴾ', 'pau^s')]);
assert.deepEqual(inverse('棕ᶠ'), [currentOwner('棕ᶠ', 'fenik')]);
assert.deepEqual(inverse('瑞香'), [currentOwner('瑞香', 'dafn')]);
assert.deepEqual(inverse('单ˢ'), [currentOwner('单ˢ', 'singular')]);
assert.deepEqual(inverse('双ᴰ'), [currentOwner('双ᴰ', 'dual')]);
assert.deepEqual(inverse('原油基ᴵ'), [currentOwner('原油基ᴵ', 'naftil')]);
assert.deepEqual(inverse('菌ᴹ症ᴼᴬ'), []);
