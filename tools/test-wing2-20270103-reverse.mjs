import {currentBody, currentOwner} from './current-readings.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const load = async name => JSON.parse(await fs.readFile(new URL(name, import.meta.url), 'utf8'));
const forward = (await load('../all.json')).items;
const reverse = (await load('../data/reverse.json')).items;
const manifest = await load('../data/wing2-20270103.json');
const inverse = body => reverse.filter(item => item.body === body).map(item => item.root);
const item = (sourceRoot, body) => ({sourceRoot, prefix: sourceRoot, body});
assert.deepEqual(manifest.restored, []);
assert.equal(Object.keys(manifest.changes).length, 2);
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

assert.deepEqual(manifest.changes, {
  narval: {old: '鲸ᴺ', current: '一角鲸'},
  apterig: {old: '鸟ᴬᴾ', current: '无ᴬ翅ᴾᴳ'},
});
assert.deepEqual(manifest.safe_reverse_aliases, {
  '鲸ᴺ': 'narval', '鸟ᴬᴾ': 'apterig',
});
assert.deepEqual(manifest.previous_aliases, {});
assert.deepEqual(manifest.reassigned, {});
assert.equal(currentOwner('防ᴾᶠ', 'profilaktik'), 'profilakt');
for (const [root, {old, current}] of Object.entries(manifest.changes)) {
  assert.equal(currentBody(root, old), current);
  assert.equal(currentBody(root, 'custom'), 'custom');
  assert.deepEqual(forward.filter(x => x.body === old).map(x => x.sourceRoot), []);
}
for (const [body, root] of Object.entries({
  '一':'unu', '角':'angul', '鲸':'balen', '鸟':'bird', '无':'sen', '无ᴬ':'an', '翅':'pter', '翅ᴾᴳ':'pterig',
  '无ᴬ液':'aneroid', '无ᴬ足ᴾᴼ':'apod', '无ᴬ瓣ᴾ':'apetal', '虎鲸':'ork', '鸟ᴷ':'kivi',
  '防ᴾᶠ':'profilakt', '防ᴾᶠ学ᴵ':'profilaktik', '民ᶜ化':'civiliz', '生ᴳᴿ具ᴬ':'generator',
})) {
  assert.deepEqual(inverse(body), [root]);
}
