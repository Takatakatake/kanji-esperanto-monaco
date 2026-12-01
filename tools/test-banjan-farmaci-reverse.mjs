import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
const changes = [
  [
    "banjan",
    "榕ᴮ",
    "木ᴮᴺ"
  ],
  [
    "koriz",
    "鼻炎",
    "炎ᴷᴿ"
  ],
  [
    "knot",
    "节ᴷ",
    "结ᴷᵀ"
  ],
  [
    "farmaci",
    "药学",
    "药ᶠᶜ"
  ],
  [
    "eksterm",
    "灭ᴱᴷ",
    "歼"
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
for (const [body, root] of [["药", "medikament"], ["药ᶠ", "farmak"], ["结", "lig"], ["结ᴺ", "nod"], ["灭", "esting"], ["榕", "fikus"], ["榕ˢ", "sikomor"], ["物理", "fizik"], ["麦ᴷ", "kinu"], ["草ᴷⱽ", "kvino"]]) {
  assert.deepEqual(reverse.items.filter(item => item.body === body).map(item => item.root), [root]);
}
