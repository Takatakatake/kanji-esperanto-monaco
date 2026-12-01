import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
const changes = [
  ["karcin", "蟹ᴷᶜ", "虾ᴷᶜ"],
  ["ekv", "马ᴱ", "兽ᴱ"],
  ["pecaj", "白菜", "草ᴾᶜ"],
  ["elektrod", "电极", "极ᴱᴸ"],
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
  ["马", "ĉeval"],
  ["蟹", "krab"],
  ["虾", "kankr"],
  ["片", "pec"],
  ["欲ᴬ", "apetit"],
  ["癌ᴷᴿ", "karcinom"],
  ["草", "herb"],
  ["电", "elektr"],
  ["白", "blank"],
  ["菜", "legom"],
];
for (const [body, root] of neighbours) {
  assert.deepEqual(reverse.items.filter(item => item.body === body).map(item => item.root), [root]);
}
