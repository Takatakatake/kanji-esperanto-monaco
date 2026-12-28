import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
const changes = [
  ["centimetr", "厘米", "厘ᶜᴹ"],
  ["mikoriz", "菌根", "菌ᴹᶻ"],
  ["ding", "犬ᴰᴺ", "兽ᴰ"],
];
for (const [root, current, old] of changes) {
  assert.deepEqual(forward.items.filter(item => item.sourceRoot === root).map(item => item.body), [root === 'mikoriz' ? '菌ᴹ根ᴿᶻ' : current]);
  for (const key of [current, old]) {
    assert.deepEqual(reverse.items.filter(item => item.body === key).map(item => item.root), [root]);
  }
  const item = (owner, body) => ({prefix: owner, sourceRoot: owner, body});
  assert.deepEqual(buildReverseItems([item(root, old)]).map(row => row.body), [old]);
  assert.throws(() => buildReverseItems([item(root, current), item('another', old)]), /conflicts/);
}
const neighbours = [
  ["犬", "hund"],
  ["犬ᴰ", "dog"],
  ["厘", "centi"],
  ["米", "metr"],
  ["肺ᴾᴵ", "pneu^moni"],
  ["肺ᴾᴺ炎ᵀ", "pneu^monit"],
];
for (const [body, root] of neighbours) {
  assert.deepEqual(reverse.items.filter(item => item.body === body).map(item => item.root), [root]);
}
