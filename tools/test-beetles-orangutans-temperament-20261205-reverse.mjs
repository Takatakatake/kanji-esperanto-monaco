import {currentBody, currentOwner} from './current-readings.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
const changes = [["krizomel", "叶甲", "虫ᴷᴿ"], ["orangutan", "猩ᴼ", "猴ᴼ"], ["orangutang", "猩ᴼᴳ", "猴ᴼᴳ"], ["cetoni", "甲ᶜ", "虫ᶜᵀ"], ["ditisk", "甲ᴰ", "虫ᴰ"], ["dermest", "甲ᴰᴿ", "虫ᴰᴿ"], ["buprest", "甲ᴮᴿ", "虫ᴮᵀ"], ["blapt", "甲ᴮᴾ", "虫ᴮᴾ"], ["temperament", "气质", "禀"]];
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
const neighbours = [["猩", "goril"], ["猩ᶜ̂", "c^impanz"], ["甲", "kiras"], ["甲ᴮ", "blend"], ["称ˢ", "simetri"], ["温", "temperatur"]];
for (const [body, root] of neighbours) {
  assert.deepEqual(reverse.items.filter(item => item.body === body).map(item => item.root), [currentOwner(body, root)]);
}
