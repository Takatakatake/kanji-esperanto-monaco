import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
const changes = [
  ["aplaŭd", "拍手", "鼓ᴬ"],
  ["satelit", "卫星", "星ˢᵀ"],
  ["licen", "蝶ᴸᶜ", "虫ᴸᶜ"],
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
  ["鼓", "tambur"],
  ["拍", "fot"],
  ["手", "man"],
  ["星", "stel"],
  ["卫", "gvardi"],
  ["虫", "insekt"],
  ["蝶", "papili"],
  ["蝶ᴸ", "lepidopter"],
  ["糖ᴷᴰ", "kand"],
];
for (const [body, root] of neighbours) {
  assert.deepEqual(reverse.items.filter(item => item.body === body).map(item => item.root), [root]);
}
