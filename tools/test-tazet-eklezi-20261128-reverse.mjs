import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
const changes = [
  ["tazet", "水仙ᵀ", "草ᵀᶻ"],
  ["makaon", "蝶ᴹ", "虫ᴹᴷ"],
  ["turbot", "比目鱼ᵀ", "鱼ᵀᴮ"],
  ["uter", "子宫", "宫ᵁ"],
  ["pirus", "梨ᴾˢ", "木ᴾᴵ"],
  ["eklezi", "教会", "教ᴱ"],
  ["uterit", "子宫炎ᵀ", "宫ᵁ炎ᵀ"],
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
  ["梨", "pir"],
  ["水仙", "narcis"],
  ["水仙ᴶ", "jonkvil"],
  ["蝶", "papili"],
  ["蝶ᴸ", "lepidopter"],
  ["蝶ᴾᴺ", "papilion"],
  ["比目鱼", "pleu^ronekt"],
  ["比目鱼ᶠ", "fles"],
  ["比目鱼ᴸ", "limand"],
  ["比目鱼ᴾᵀ", "plates"],
  ["教", "instru"],
  ["宫", "palac"],
  ["子", "id"],
  ["库ᴳ", "garaĝ"],
];
for (const [body, root] of neighbours) {
  assert.deepEqual(reverse.items.filter(item => item.body === body).map(item => item.root), [root]);
}
