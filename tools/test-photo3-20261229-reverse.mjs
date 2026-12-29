import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const load = async name => JSON.parse(await fs.readFile(new URL(name, import.meta.url), 'utf8'));
const forward = (await load('../all.json')).items;
const reverse = (await load('../data/reverse.json')).items;
const manifest = await load('../data/photo3-20261229.json');
const inverse = body => reverse.filter(item => item.body === body).map(item => item.root);
const item = (sourceRoot, body) => ({sourceRoot, prefix: sourceRoot, body});
assert.deepEqual(manifest.restored, []);
assert.equal(Object.keys(manifest.changes).length, 3);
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



assert.equal(Object.keys(manifest.safe_reverse_aliases).length, 2);
assert.deepEqual(manifest.reassigned, {'照': {previous:'fotograf',current:'ilumin'}});
for (const [body, root] of [
  ['拍','fot'], ['记ᴳ','graf'], ['拍志ᴳ','fotografi'], ['照ᴵᶜ','iluminaci'],
  ['新','nov'], ['新ᴺᴱ','neo'], ['鸟ᴼ','ornit'], ['照','ilumin'], ['拍记ᴳ','fotograf'],
]) assert.deepEqual(inverse(body), [root]);
assert.deepEqual(buildReverseItems([item('fotograf','照')]).map(i => i.root), ['fotograf']);
