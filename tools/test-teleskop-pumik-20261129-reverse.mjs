import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
const changes = [
  ["teleskop", "远镜ˢᴷ", "镜ᵀ"],
  ["kiang", "驴ᴷ", "兽ᴷ"],
  ["stratus", "层云", "层ˢ"],
  ["balot", "投票", "票ᴮᴬ"],
  ["bantam", "鸡ᴮ", "鸟ᴮᴺ"],
  ["vanes", "蝶ⱽ", "虫ⱽᴺ"],
  ["pumik", "浮石", "磨ᴾᴹ"],
  ["kilometr", "千ᴷᴵ米", "千ᴷ"],
  ["milimetr", "毫米", "毫ᴹᴹ"],
  ["pinastr", "松ᴾˢ", "木ᴾᴿ"],
  ["pipistrel", "蝠ᴾ", "兽ᴾᴾ"],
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
  ["松", "pin"],
  ["蝠", "vespert"],
  ["驴", "azen"],
  ["鸡", "kok"],
  ["蝶", "papili"],
  ["寓ᶠ", "fabl"],
  ["寓", "apartament"],
  ["米", "metr"],
  ["毫", "mili"],
];
for (const [body, root] of neighbours) {
  assert.deepEqual(reverse.items.filter(item => item.body === body).map(item => item.root), [root]);
}
