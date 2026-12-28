import {currentBody, currentOwner, restoredOwner} from './current-readings.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const load = async name => JSON.parse(await fs.readFile(new URL(name, import.meta.url), 'utf8'));
const forward = (await load('../all.json')).items;
const reverse = (await load('../data/reverse.json')).items;
const manifest = await load('../data/logi-20261227.json');
const inverse = body => reverse.filter(item => item.body === body).map(item => item.root);
const item = (sourceRoot, body) => ({sourceRoot, prefix: sourceRoot, body});
assert.deepEqual(manifest.restored, []);
assert.equal(Object.keys(manifest.changes).length, 7);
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
  'metodologi': {old: '方法学', current: '法ᴹ学ᴸᴳ'},
  'ontologi': {old: '存在学', current: '在ᴼ学ᴸᴳ'},
  'leu^kemi': {old: '白血病', current: '白ᴸᴱ血ᴱ病'},
  'gau^r': {old: '兽ᴳ', current: '牛ᴳ'},
  'heteronomi': {old: '他律', current: '他律ᴺ'},
  'anemi': {old: '贫血', current: '贫血ᴱ'},
  'notakant': {old: '刺背', current: '背刺ᴬ'},
});

assert.deepEqual(inverse('木ᴰ'), [currentOwner('木ᴰ', 'der')]);
assert.deepEqual(inverse('豆ᴰᴿ'), [currentOwner('豆ᴰᴿ', 'der')]);
assert.deepEqual(inverse('木ᴰᶠ'), [currentOwner('木ᴰᶠ', 'dafn')]);
assert.deepEqual(inverse('棕ᶠ'), [currentOwner('棕ᶠ', 'fenik')]);
assert.deepEqual(inverse('瑞香'), [currentOwner('瑞香', 'dafn')]);
assert.deepEqual(inverse('单ˢ'), [currentOwner('单ˢ', 'singular')]);
assert.deepEqual(inverse('双ᴰ'), [currentOwner('双ᴰ', 'dual')]);
assert.deepEqual(inverse('原油基ᴵ'), [currentOwner('原油基ᴵ', 'naftil')]);
for (const unused of ['方法ᴹ学ᴸᴳ', '存在ᴼ学ᴸᴳ', '雷鸟', '雷鸟ᴸᴰ']) {
  assert.deepEqual(inverse(unused), []);
}
