import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
const changes = [
  ["gosipi", "棉ᴳ", "草ᴳˢ"],
  ["kupres", "柏ᴷ", "木ᴷˢ"],
  ["desmod", "蝠ᴰ", "兽ᴰˢ"],
  ["stakis", "水苏ˢˢ", "草ˢᵀᴬ"],
  ["legend", "读须", "传ᴸ"],
];
for (const [root, current, old] of changes) {
  assert.deepEqual(forward.items.filter(item => item.sourceRoot === root).map(item => item.body), [current]);
  for (const key of [current, old]) {
    assert.deepEqual(reverse.items.filter(item => item.body === key).map(item => item.root), [root]);
  }
  const item = (owner, body) => ({prefix: owner, sourceRoot: owner, body});
  assert.deepEqual(buildReverseItems([item(root, old)]).map(row => row.body), [old]);
  assert.throws(() => buildReverseItems([item(root, current), item('another', old)]), /conflicts/);
}
const neighbours = [
  ["棉", "vat"],
  ["棉ᴷ", "koton"],
  ["柏", "cipres"],
  ["柏ᵀ", "taksus"],
  ["蝠", "vespert"],
  ["蝠ᶠ", "filostom"],
  ["水苏", "staki"],
  ["水苏ᴮ", "betonik"],
  ["水苏糖ᴼ", "stakioz"],
  ["读", "leg"],
  ["须", "end"],
  ["传", "komunik"],
  ["传ᵀ", "transmisi"],
  ["遗传", "genetik"],
];
for (const [body, root] of neighbours) {
  assert.deepEqual(reverse.items.filter(item => item.body === body).map(item => item.root), [root]);
}
