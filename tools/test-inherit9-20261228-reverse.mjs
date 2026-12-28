import {currentBody, currentOwner} from './current-readings.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const load = async name => JSON.parse(await fs.readFile(new URL(name, import.meta.url), 'utf8'));
const forward = (await load('../all.json')).items;
const reverse = (await load('../data/reverse.json')).items;
const manifest = await load('../data/inherit9-20261228.json');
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
  assert.ok(!forward.some(x => x.body === body));
}
assert.deepEqual(manifest.changes, {
  'magneton': {old: '磁子', current: '磁子ᴼ'},
  'uratemi': {old: '尿酸盐血', current: '尿酸盐血ᴱ'},
  'fibrinogen': {old: '纤蛋白生', current: '纤蛋白生ᴳ'},
  'taoism': {old: '道主义', current: '道ᵀ主义'},
  'taoist': {old: '道家', current: '道ᵀ家'},
  'salikilat': {old: '柳基盐ᴬ', current: '柳基ᴵ盐ᴬ'},
  'butilhidroksi': {old: '丁基水ᴴ氧', current: '丁基ᴵ水ᴴ氧'},
  'dimetoksi': {old: '二甲氧', current: '二ᴰᴵ甲ᴹᴱ氧'},
  'dietil': {old: '二乙基', current: '二ᴰᴵ乙ᴱᵀ基ᴵ'},
});

for (const [letter, old, root] of [['a','性ᴬᶠ','afrodit'], ['v','硫ⱽ','vulkan']]) {
  const bucket = (await load('../data/ke-' + letter + '.json')).items;
  assert.ok(!bucket.some(item => item.body === old));
  assert.deepEqual(inverse(old), [currentOwner(old, root)]);
}
assert.deepEqual(inverse('基'), [currentOwner('基', 'baz')]);
assert.deepEqual(inverse('基ᴵ'), [currentOwner('基ᴵ', 'il')]);
assert.deepEqual(inverse('二ᴰᴵ'), [currentOwner('二ᴰᴵ', 'di')]);
assert.deepEqual(inverse('两'), [currentOwner('两', 'ambaŭ')]);
assert.deepEqual(inverse('性ˢ'), [currentOwner('性ˢ', 'seks')]);
assert.deepEqual(inverse('硫化ᴵᴰ'), [currentOwner('硫化ᴵᴰ', 'sulfid')]);
assert.deepEqual(inverse('法ᴹ学ᴸᴳ'), [currentOwner('法ᴹ学ᴸᴳ', 'metodologi')]);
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
