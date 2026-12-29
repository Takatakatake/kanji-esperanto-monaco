import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const load = async name => JSON.parse(await fs.readFile(new URL(name, import.meta.url), 'utf8'));
const forward = (await load('../all.json')).items;
const reverse = (await load('../data/reverse.json')).items;
const manifest = await load('../data/naut30-20261230.json');
const inverse = body => reverse.filter(item => item.body === body).map(item => item.root);
const item = (sourceRoot, body) => ({sourceRoot, prefix: sourceRoot, body});
assert.deepEqual(manifest.restored, []);
assert.equal(Object.keys(manifest.changes).length, 8);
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





assert.equal(Object.keys(manifest.safe_reverse_aliases).length, 5);
assert.deepEqual(manifest.previous_aliases, {'木ᴾᴬᴸ':'palisandr'});
assert.deepEqual(manifest.reassigned, {
  '木ᴴᵀ': {previous:'hematoksil',current:'hortensi'},
  '木ᴱᴷ': {previous:'eritroksil',current:'eŭkalipt'},
  '木ᴾᴰ': {previous:'podokarp',current:'palisandr'}
});
for (const [body, change] of Object.entries(manifest.reassigned)) {
  assert.deepEqual(inverse(body), [change.current]);
  assert.deepEqual(buildReverseItems([item(change.previous, body)]).map(i => i.root), [change.previous]);
}
for (const [body, root] of [['血ᴴᵀ','hemat'], ['木ᴷ','ksil'], ['红ᴱ','eritr'], ['面包','pan'], ['果','frukt'], ['足ᴾᴼ','pod'], ['矛尾鱼','celakant'], ['鱼ᴬᴷ','arkiteu^t']]) {
  assert.deepEqual(inverse(body), [root]);
}
