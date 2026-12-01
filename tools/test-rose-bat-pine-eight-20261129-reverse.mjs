import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
const changes = [
  ["eglanteri", "玫ᴱ", "草ᴱᴬ"],
  ["ocelot", "猫ᴼ", "兽ᴼᶜ"],
  ["skvaten", "鲨ˢᵀ", "鱼ˢⱽ"],
  ["larici", "松ᴸ", "木ᴸᴿ"],
  ["pterop", "蝠ᴾᵀ", "兽ᴾᵀ"],
  ["valabi", "袋鼠ⱽ", "兽ⱽᴸ"],
  ["filatel", "集邮", "邮ᶠ"],
  ["filateli", "集邮ᶠᴵ", "邮ᶠᴵ"],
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
  ["玫", "roz"],
  ["猫", "kat"],
  ["鲨", "ŝark"],
  ["鲨ˢ", "skval"],
  ["松", "pin"],
  ["蝠", "vespert"],
  ["蝠ᴾ", "pipistrel"],
  ["袋鼠", "makrop"],
  ["袋鼠ᴷ", "kanguru"],
  ["邮", "poŝt"],
];
for (const [body, root] of neighbours) {
  assert.deepEqual(reverse.items.filter(item => item.body === body).map(item => item.root), [root]);
}
