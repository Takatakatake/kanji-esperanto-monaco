import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
const changes = [
  ["pumili", "松ᴾᴹ", "木ᴾᴹ"],
  ["labrusk", "葡ᴸ", "草ᴸᴮ"],
  ["dafodil", "水仙ᴰ", "草ᴰᶠ"],
  ["kontralt", "女低音", "女低"],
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
  ["松ᴹ", "mug"],
  ["葡", "vit"],
  ["葡ᵁ", "uv"],
  ["水仙", "narcis"],
  ["水仙ᴶ", "jonkvil"],
  ["女高音", "sopran"],
  ["低音", "bordun"],
];
for (const [body, root] of neighbours) {
  assert.deepEqual(reverse.items.filter(item => item.body === body).map(item => item.root), [root]);
}
