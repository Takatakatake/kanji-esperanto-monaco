import {currentBody} from './current-readings.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const load = async name => JSON.parse(await fs.readFile(new URL(name, import.meta.url), 'utf8'));
const forward = (await load('../all.json')).items;
const reverse = (await load('../data/reverse.json')).items;
const manifest = await load('../data/inter3-20270102.json');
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

assert.deepEqual(manifest.changes, {
  interpol: {old: '插ᴵᵀ', current: '间插ᴾ'},
  filantrop: {old: '博爱者', current: '爱ᶠ人ᴬ'},
  filantropi: {old: '博爱', current: '爱ᶠ人ᴬi'},
});
assert.deepEqual(manifest.safe_reverse_aliases, {
  '插ᴵᵀ': 'interpol', '博爱者': 'filantrop', '博爱': 'filantropi',
});
assert.deepEqual(manifest.previous_aliases, {});
assert.deepEqual(manifest.reassigned, {});
assert.deepEqual(manifest.linked_reverse_forms, {});
assert.deepEqual(manifest.composite_readings, {});
for (const [root, {old, current}] of Object.entries(manifest.changes)) {
  assert.equal(currentBody(root, old), current);
  assert.equal(currentBody(root, 'custom'), 'custom');
  assert.ok(!forward.some(x => x.body === old));
}
// Keep independent readings, including fil in the sense of son.
for (const [body, root] of Object.entries({
  '间': 'inter', '插': 'stik', '插ᴵ': 'insert', '儿': 'fil',
  '爱': 'am', '爱ᶠ': 'fil', '人': 'hom', '人ᴬ': 'antrop',
  '厌人ᴬ': 'mizantrop', '经爱ᶠi': 'bibliofili',
})) {
  assert.deepEqual(inverse(body), [root]);
}
