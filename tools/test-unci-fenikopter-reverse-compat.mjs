import {currentBody, currentOwner} from './current-readings.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
for (const [root, body, historical] of [['unci','豹ᵁ','兽ᵁᶜ'], ['fenikopter','火烈鸟ᶠᴱ','鸟ᶠᴾ']]) {
  assert.deepEqual(forward.items.filter(item => item.sourceRoot === root).map(item => item.body), [currentBody(root, body)]);
  for (const key of [body, historical]) {
    assert.deepEqual(reverse.items.filter(item => item.body === key).map(item => item.root), [currentOwner(key, root)]);
  }
  const item = (owner, key) => ({prefix: owner, sourceRoot: owner, body: key});
  assert.deepEqual(buildReverseItems([item(root, historical)]).map(row => row.body), [historical]);
  assert.throws(() => buildReverseItems([item(root, body), item('another', historical)]), /conflicts/);
}
for (const [key, owner] of [['火烈鸟','flameng'], ['豹','panter'], ['豹ᴸ','leopard'], ['鸟ᶠᴺ','fenikur'], ['雪','neĝ']]) {
  assert.deepEqual(reverse.items.filter(item => item.body === key).map(item => item.root), [owner]);
}
