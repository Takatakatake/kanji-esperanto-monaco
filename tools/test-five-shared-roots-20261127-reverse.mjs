import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
const changes = [
  [
    "robur",
    "橡ᴿ",
    "木ᴿᴮ"
  ],
  [
    "au^rikulari",
    "木耳",
    "菌ᴬᵁ̆"
  ],
  [
    "futbal",
    "足球",
    "球ᶠ"
  ],
  [
    "negund",
    "枫ᴺ",
    "木ᴺᴳ"
  ],
  [
    "citron",
    "柠ᶜ",
    "果ᶜ"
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
const neighbours = [
  [
    "橡",
    "kverk"
  ],
  [
    "橡ᴳ",
    "glan"
  ],
  [
    "枫",
    "acer"
  ],
  [
    "木",
    "lign"
  ],
  [
    "耳",
    "orel"
  ],
  [
    "球",
    "pilk"
  ],
  [
    "柠",
    "limon"
  ],
  [
    "麦ᴴ",
    "horde"
  ]
];
for (const [body, root] of neighbours) {
  assert.deepEqual(reverse.items.filter(item => item.body === body).map(item => item.root), [root]);
}
