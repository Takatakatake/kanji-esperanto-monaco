import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
const changes = [["harpal", "甲ᴴ", "虫ᴴ"], ["spatang", "海胆ˢ", "虫ˢᴾ"], ["tortrik", "蛾ᵀᴿ", "虫ᵀᵀ"]];
for (const [root, current, old] of changes) {
  assert.deepEqual(forward.items.filter(item => item.sourceRoot === root).map(item => item.body), [current]);
  for (const key of [current, old]) {
    assert.deepEqual(reverse.items.filter(item => item.body === key).map(item => item.root), [root]);
  }
  const item = (owner, body) => ({prefix: owner, sourceRoot: owner, body});
  const synthetic = buildReverseItems([item(root, "custom")]);
  assert.deepEqual(synthetic.map(row => row.body), ["custom"]);
  assert.throws(() => buildReverseItems([item(root, current), item('another', old)]), /conflicts/);
}
const neighbours = [["甲", "kiras"], ["甲ᴷᴸ", "koleopter"], ["海胆", "ekin"], ["海胆ᴱᴴ̂", "eh^in"], ["蛾", "mote"], ["单ᴹᴱ", "menu"], ["禀", "temperament"], ["温", "temperatur"]];
for (const [body, root] of neighbours) {
  assert.deepEqual(reverse.items.filter(item => item.body === body).map(item => item.root), [root]);
}
