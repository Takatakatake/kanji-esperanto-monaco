import {currentBody, currentOwner} from './current-readings.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const load = async name => JSON.parse(await fs.readFile(new URL(name, import.meta.url), 'utf8'));
const forward = (await load('../all.json')).items;
const reverse = (await load('../data/reverse.json')).items;
const manifest = await load('../data/lip8-20261230.json');
const inverse = body => reverse.filter(item => item.body === body).map(item => item.root);
const item = (sourceRoot, body) => ({sourceRoot, prefix: sourceRoot, body});
assert.deepEqual(manifest.restored, []);
assert.equal(Object.keys(manifest.changes).length, 8);
for (const [root, {current}] of Object.entries(manifest.changes)) {
  assert.deepEqual(forward.filter(x => x.sourceRoot === root && x.type !== 'sep').map(x => x.body), [currentBody(root, current)]);
  assert.deepEqual(inverse(current), [root]);
}
for (const [key, root] of Object.entries({...manifest.safe_reverse_aliases, ...manifest.previous_aliases})) {
  assert.deepEqual(inverse(key), [currentOwner(key, root)]);

  const custom = buildReverseItems([item(root, 'custom')]);
  assert.deepEqual(custom.map(row => row.body), ['custom']);
  assert.throws(() => buildReverseItems([item(root, manifest.changes[root].current), item('another', key)]), /conflicts/);
}






assert.equal(Object.keys(manifest.safe_reverse_aliases).length, 8);
assert.deepEqual(manifest.previous_aliases, {});
assert.deepEqual(manifest.reassigned, {});
assert.deepEqual(manifest.linked_reverse_forms, {'脂ᴸᴵ':'lip','脂o解ᴸ':'lipoliz','脂o蛋白':'lipoprotein','脂az':'lipaz'});
for (const [body, root] of Object.entries(manifest.linked_reverse_forms)) {
  assert.deepEqual(inverse(body), [root]);
  assert.equal(forward.some(x => x.body === body), false);
}
for (const [body, root] of [['唇','lip'], ['脂','gras'], ['脂ᴸ','lard'], ['脂ᴸᴾ','lipid'], ['心ᴷᴰ记ᴳ','kardiograf'], ['语','lingv'], ['学ᴵ','ik']]) {
  assert.deepEqual(inverse(body), [root]);
}
