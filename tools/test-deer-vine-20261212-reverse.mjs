import {currentBody, currentOwner} from './current-readings.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
const changes = [["mazam", "鹿ᴹ", "兽ᴹᶻ"], ["gvemul", "鹿ᴳ", "兽ᴳᴹ"], ["blastocer", "鹿ᴮᴸ", "兽ᴮˢ"], ["barbaden", "蔓ᴮ", "西番莲"], ["dikotom", "二ᴰᴷ切ᵀᴼ", "叉ᴰ"]];
for (const [root, current, old] of changes) {
  assert.deepEqual(forward.items.filter(item => item.sourceRoot === root).map(item => item.body), [currentBody(root, current)]);
  for (const key of [current, old]) {
    assert.deepEqual(reverse.items.filter(item => item.body === key).map(item => item.root), [currentOwner(key, root)]);
  }
  const item = (owner, body) => ({prefix: owner, sourceRoot: owner, body});
  const synthetic = buildReverseItems([item(root, "custom")]);
  assert.deepEqual(synthetic.map(row => row.body), ["custom"]);
  assert.throws(() => buildReverseItems([item(root, current), item('another', old)]), /conflicts/);
}
const neighbours = [["鹿", "cerv"], ["鹿ᴰ", "dama"], ["鹿ᴷ", "kapreol"], ["鹿ᴮ", "boac"], ["蔓", "sarment"], ["蔓ᴸ", "lian"], ["叉", "fork"], ["叉ᴮ", "bifid"], ["微切ᵀᴼ", "mikrotom"], ["二ᴰᴵ子叶", "dikotiledon"], ["统ᴾ", "prezident"], ["义", "justic"], ["千ᴷᴵ足ᴾᴼ", "kilopod"], ["刺鱼", "gasteroste"], ["文ᴸ", "literatur"], ["视", "televid"]];
for (const [body, root] of neighbours) {
  assert.deepEqual(reverse.items.filter(item => item.body === body).map(item => item.root), [currentOwner(body, root)]);
}
