import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
const changes = [
  [
    "impertinent",
    "无礼",
    "放肆"
  ],
  [
    "supermarkt",
    "超市",
    "市ˢ"
  ],
  [
    "manat",
    "海牛",
    "兽ᴹᴬ"
  ],
  [
    "dugong",
    "海牛ᴰ",
    "兽ᴰᴳ"
  ],
  [
    "rosmar",
    "海象",
    "海豹ᴿ"
  ]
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
for (const [body, root] of [['海豹','fok'], ['木ᴳᴷ','gink'], ['市','urb'], ['海','mar'], ['象','elefant'], ['牛','bov']]) {
  assert.deepEqual(reverse.items.filter(item => item.body === body).map(item => item.root), [root]);
}
