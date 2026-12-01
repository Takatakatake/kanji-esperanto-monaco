import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
const changes = [
  [
    "kari",
    "虫牙",
    "蛀牙"
  ],
  [
    "karton",
    "纸板",
    "板ᴷ"
  ],
  [
    "kanin",
    "犬齿",
    "齿ᴷ"
  ],
  [
    "tanka",
    "短歌",
    "歌ᵀ"
  ],
  [
    "tenis",
    "网球",
    "网ᵀ"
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
for (const [body, root] of [["卡", "kart"], ["板", "plank"], ["纸", "paper"], ["犬", "hund"], ["齿", "dent"], ["网", "ret"], ["球", "pilk"], ["歌", "uta"], ["短诗", "hajk"], ["南ᴬ", "antarkt"], ["极ᴬ", "arkt"], ["物理", "fizik"]]) {
  assert.deepEqual(reverse.items.filter(item => item.body === body).map(item => item.root), [root]);
}
