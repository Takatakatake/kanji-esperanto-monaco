import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const load = async name => JSON.parse(await fs.readFile(new URL(name, import.meta.url), 'utf8'));
const forward = (await load('../all.json')).items;
const reverse = (await load('../data/reverse.json')).items;
const manifest = await load('../data/fag29-20261229.json');
const inverse = body => reverse.filter(item => item.body === body).map(item => item.root);
const item = (sourceRoot, body) => ({sourceRoot, prefix: sourceRoot, body});
assert.deepEqual(manifest.restored, []);
assert.equal(Object.keys(manifest.changes).length, 29);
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




assert.equal(Object.keys(manifest.safe_reverse_aliases).length, 29);
assert.equal(Object.keys(manifest.previous_aliases).length, 8);
assert.deepEqual(manifest.reassigned, {'鱼ᴬᴷ': {previous:'akantias',current:'arkiteu^t'}});
for (const [body, root] of Object.entries(manifest.linked_reverse_forms)) assert.deepEqual(inverse(body), [root]);
for (const [body, root] of [
  ['鱼ᴬᴷ','arkiteu^t'], ['鲨ᴬ','akantias'], ['吞','glut'], ['吞ᶠᴳ','fag'],
  ['尿','urin'], ['尿ᵁᴿ','ur'], ['公顷','hektar'], ['兽ᴹ','marmoz']
]) assert.deepEqual(inverse(body), [root]);
assert.deepEqual(buildReverseItems([item('akantias','鱼ᴬᴷ')]).map(i => i.root), ['akantias']);
