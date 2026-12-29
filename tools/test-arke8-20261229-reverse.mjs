import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const load = async name => JSON.parse(await fs.readFile(new URL(name, import.meta.url), 'utf8'));
const forward = (await load('../all.json')).items;
const reverse = (await load('../data/reverse.json')).items;
const manifest = await load('../data/arke8-20261229.json');
const inverse = body => reverse.filter(item => item.body === body).map(item => item.root);
const item = (sourceRoot, body) => ({sourceRoot, prefix: sourceRoot, body});
assert.deepEqual(manifest.restored, []);
assert.equal(Object.keys(manifest.changes).length, 7);
for (const [root, {current}] of Object.entries(manifest.changes)) {
  assert.deepEqual(forward.filter(x => x.sourceRoot === root && x.type !== 'sep').map(x => x.body), [current]);
  assert.deepEqual(inverse(current), [root]);
}
for (const [key, root] of Object.entries({...manifest.safe_reverse_aliases, ...manifest.previous_aliases})) {
  assert.deepEqual(inverse(key), [root]);
  if (key === '菌ᴬᴷ') continue;
  const custom = buildReverseItems([item(root, 'custom')]);
  assert.deepEqual(custom.map(row => row.body), ['custom']);
  assert.throws(() => buildReverseItems([item(root, manifest.changes[root].current), item('another', key)]), /conflicts/);
}

assert.equal(Object.keys(manifest.safe_reverse_aliases).length, 8);
assert.deepEqual(manifest.reassigned, {'菌ᴬ': {previous: 'astre', current: 'arke'}});
assert.deepEqual(forward.filter(i => i.sourceRoot === 'arke').map(i => i.body).sort(), ['方舟', '菌ᴬ', '原ᴬ'].sort());
for (const body of ['方舟', '菌ᴬ', '菌ᴬᴷ', '原ᴬ']) assert.deepEqual(inverse(body), ['arke']);
assert.deepEqual(inverse('茸ᴬ'), ['astre']);
assert.deepEqual(inverse('菌'), ['fung']);
assert.throws(() => buildReverseItems([item('arke','菌ᴬ'), item('other','菌ᴬᴷ')]), /conflicts/);
