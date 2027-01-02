import {currentBody, currentOwner} from './current-readings.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const load = async name => JSON.parse(await fs.readFile(new URL(name, import.meta.url), 'utf8'));
const forward = (await load('../all.json')).items;
const reverse = (await load('../data/reverse.json')).items;
const manifest = await load('../data/prof4-20270102.json');
const inverse = body => reverse.filter(item => item.body === body).map(item => item.root);
const item = (sourceRoot, body) => ({sourceRoot, prefix: sourceRoot, body});
assert.deepEqual(manifest.restored, []);
assert.equal(Object.keys(manifest.changes).length, 4);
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
  profilakt: {old: '防ᴾᴿ', current: '防ᴾᶠ'},
  profilaktik: {old: '防ᴾᶠ', current: '防ᴾᶠ学ᴵ'},
  civiliz: {old: '教ᶜ', current: '民ᶜ化'},
  generator: {old: '发电ᴳ', current: '生ᴳᴿ具ᴬ'},
});
assert.deepEqual(manifest.safe_reverse_aliases, {
  '防ᴾᴿ': 'profilakt', '教ᶜ': 'civiliz', '发电ᴳ': 'generator',
});
assert.deepEqual(manifest.previous_aliases, {});
assert.deepEqual(manifest.reassigned, {'防ᴾᶠ': {previous: 'profilaktik', current: 'profilakt'}});
assert.equal(currentOwner('防ᴾᶠ', 'profilaktik'), 'profilakt');
for (const [root, {old, current}] of Object.entries(manifest.changes)) {
  assert.equal(currentBody(root, old), current);
  assert.equal(currentBody(root, 'custom'), 'custom');
  const replacement = manifest.reassigned[old]?.current;
  assert.deepEqual(forward.filter(x => x.body === old).map(x => x.sourceRoot), replacement ? [replacement] : []);
}
for (const [body, root] of Object.entries({
  '防': 'defend', '防ᴾ': 'prevent', '学ᴵ': 'ik',
  '民ᶜ': 'civil', '化': 'iz', '民ᶜ化态ᴬ': 'civilizaci',
  '生ᴳᴿ': 'gener', '具ᴬ': 'ator', '发电': 'dinam',
  '教': 'instru', '鸟ᴬᴾ': 'apterig', '鲸ᴺ': 'narval',
})) {
  assert.deepEqual(inverse(body), [root]);
}
