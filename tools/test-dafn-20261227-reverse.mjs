import {currentBody, currentOwner} from './current-readings.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const load = async name => JSON.parse(await fs.readFile(new URL(name, import.meta.url), 'utf8'));
const forward = (await load('../all.json')).items;
const reverse = (await load('../data/reverse.json')).items;
const manifest = await load('../data/dafn-20261227.json');
const inverse = body => reverse.filter(item => item.body === body).map(item => item.root);
const item = (sourceRoot, body) => ({sourceRoot, prefix: sourceRoot, body});
assert.deepEqual(manifest.restored, []);
assert.equal(Object.keys(manifest.changes).length, 1);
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
  'dafn': {old: '瑞香', current: '木ᴰᶠ'},
});

assert.deepEqual(inverse('木ᴰ'), [currentOwner('木ᴰ', 'der')]);
assert.deepEqual(inverse('豆ᴰᴿ'), [currentOwner('豆ᴰᴿ', 'der')]);
assert.deepEqual(inverse('木ᴰᶠ'), [currentOwner('木ᴰᶠ', 'dafn')]);
assert.deepEqual(inverse('棕ᶠ'), [currentOwner('棕ᶠ', 'fenik')]);
assert.deepEqual(inverse('瑞香'), [currentOwner('瑞香', 'dafn')]);
assert.deepEqual(inverse('单ˢ'), [currentOwner('单ˢ', 'singular')]);
assert.deepEqual(inverse('双ᴰ'), [currentOwner('双ᴰ', 'dual')]);
assert.deepEqual(inverse('原油基ᴵ'), [currentOwner('原油基ᴵ', 'naftil')]);
assert.deepEqual(inverse('菌ᴹ症ᴼᴬ'), []);
