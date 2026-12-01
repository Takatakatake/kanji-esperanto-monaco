import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
const changes = [
  ["instinkt", "本能", "本"],
  ["piĵam", "睡衣", "睡ᴾ"],
  ["molekul", "分子", "分ᴹᴸ"],
  ["martagon", "百合ᴹ", "草ᴹᴳ"],
  ["tine", "蛾ᵀ", "虫ᵀ"],
  ["hospital", "医院", "医ᴴ"],
  ["dioskore", "薯ᴰ", "草ᴰᴿ"],
  ["sfing", "蛾ˢ", "天蛾"],
  ["akeronti", "蛾ᴬ", "虫ᴬᴵ"],
  ["ah^eronti", "蛾ᴬᴴ̂", "虫ᴬᴴ̂"],
  ["atropos", "蛾ᴬᵀ", "虫ᴬᴾ"],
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
  ["蛾", "mote"],
  ["蛾ᴴ", "hermini"],
  ["蛾ᴮ", "bombiks"],
  ["薯", "maniok"],
  ["薯ᴵ", "ignam"],
  ["百合", "lili"],
  ["副本", "duplikat"],
  ["使ᴬᴾ", "apostol"],
  ["天蛾脂ᴸᴾ", "sfinglipid"],
];
for (const [body, root] of neighbours) {
  assert.deepEqual(reverse.items.filter(item => item.body === body).map(item => item.root), [root]);
}
