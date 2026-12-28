import {currentBody, currentOwner} from './current-readings.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
for (const [root, body, historical] of [['izatis', '狐ᴵ', '兽ᴵ'],
  ['mug', '松ᴹ', '木ᴹᵁ'],
  ['dig', '堤', '拦'],
  ['klementin', '橘ᴷ', '木ᴷᴸᴱ'],
  ['hektar', '百亩', '公顷']]) {
  assert.deepEqual(forward.items.filter(item => item.sourceRoot === root).map(item => item.body), [currentBody(root, body)]);
  for (const key of [body, historical]) {
    assert.deepEqual(reverse.items.filter(item => item.body === key).map(item => item.root), [currentOwner(key, root)]);
  }
  const item = (owner, key) => ({prefix: owner, sourceRoot: owner, body: key});
  assert.deepEqual(buildReverseItems([item(root, historical)]).map(row => row.body), [historical]);
  assert.throws(() => buildReverseItems([item(root, body), item('another', historical)]), /conflicts/);
}
for (const [key, owner] of [['雪松','cedr'], ['盐ᴴ','halo'], ['植ᶠ','fit'], ['爵','baron'], ['堤','dig'], ['堤ᴳ̂','g^et'], ['堤ᴹ','mole'], ['木ᴷᴸᴱᴿ','klerodendr'], ['橘','mandarin'], ['果','frukt'], ['蛋奶','flan'], ['饼ᶠ','flan'], ['柴','alumet'], ['自ᴬ主义','au^tism']]) {
  assert.deepEqual(reverse.items.filter(item => item.body === key).map(item => item.root), [owner]);
}
