import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
const changes = [["glac^er", "冰河", "冰川"]];
for (const [root, current, old] of changes) {
  assert.deepEqual(forward.items.filter(item => item.sourceRoot === root).map(item => item.body), [current]);
  for (const key of [current, old]) {
    assert.deepEqual(reverse.items.filter(item => item.body === key).map(item => item.root), [root]);
  }
  const item = (owner, body) => ({prefix: owner, sourceRoot: owner, body});
  const synthetic = buildReverseItems([item(root, "custom")]);
  assert.deepEqual(synthetic.map(row => row.body), ["custom"]);
  assert.throws(() => buildReverseItems([item(root, current), item('another', old)]), /conflicts/);
}
const neighbours = [["冰", "glaci"], ["河", "river"], ["鸭", "anas"], ["地ᴳ", "geo"], ["来", "ven"], ["行", "ad"], ["驼ᴳ", "gvanak"], ["驼ᴸ", "ljam"], ["鹿ⱽ", "venad"], ["鸭ᴹ", "merg^"], ["累具ᴬ", "akumulator"], ["棕ᶠ", "fenik"], ["棕ᴹ", "metroksil"], ["鹦ᴸ", "lori"], ["地ᴳ热ᵀ学ᴵ", "geotermik"], ["表ᴱ记ᴳ学ᴵ", "epigrafik"], ["共ˢ名ᴼ学ᴵ", "sinonimik"], ["支ᴷ学ᴵ", "kladik"], ["冠ᴷᴸ", "kalot"], ["极ᴾ", "polus"], ["谷", "val"]];
for (const [body, root] of neighbours) {
  assert.deepEqual(reverse.items.filter(item => item.body === body).map(item => item.root), [root]);
}
