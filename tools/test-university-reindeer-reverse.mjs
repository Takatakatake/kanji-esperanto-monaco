import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
const changes = [
  [
    "universitat",
    "大学",
    "学ᵁ"
  ],
  [
    "boac",
    "驯鹿ᴮ",
    "鹿ᴮ"
  ],
  [
    "karibu",
    "驯鹿ᴷ",
    "兽ᴷᴿ"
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
for (const [body, root] of [['驯鹿','rangifer'], ['鹿','cerv'], ['学','lern'], ['海牛','manat'], ['海牛ᴰ','dugong'], ['海象','rosmar'], ['木ᴳᴷ','gink']]) {
  assert.deepEqual(reverse.items.filter(item => item.body === body).map(item => item.root), [root]);
}
