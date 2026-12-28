import {currentBody, currentOwner, restoredOwner} from './current-readings.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const load = async name => JSON.parse(await fs.readFile(new URL(name, import.meta.url), 'utf8'));
const forward = (await load('../all.json')).items;
const reverse = (await load('../data/reverse.json')).items;
const manifest = await load('../data/seed-twelve-20261221.json');
const inverse = body => reverse.filter(item => item.body === body).map(item => item.root);
const item = (sourceRoot, body) => ({sourceRoot, prefix: sourceRoot, body});
assert.deepEqual(manifest.restored, ["cercid", "kolute", "sparti"]);
assert.equal(Object.keys(manifest.changes).length, 15);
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



assert.deepEqual(inverse('木ᴷᴾ'), [currentOwner('木ᴷᴾ', 'kopaiv')]);
assert.deepEqual(inverse('木ᴷᴼᴾ'), [currentOwner('木ᴷᴼᴾ', 'kopaifer')]);
assert.deepEqual(inverse('豆ᴷᴾ'), [currentOwner('豆ᴷᴾ', 'kopaifer')]);
assert.deepEqual(inverse('二ᴰᴵ'), [currentOwner('二ᴰᴵ', 'di')]);
assert.deepEqual(inverse('二ᴮ'), [currentOwner('二ᴮ', 'bi')]);
