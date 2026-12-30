import {currentOwner} from './current-readings.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
for (const [root, body, historical] of [['korsak', '狐ᴷ', '兽ᴷˢ'],
  ['hematit', '赤铁矿', '矿ᴴ'],
  ['kolokazi', '芋', '草ᴷᶻ'],
  ['kolokasi', '芋ᴷˢ', '草ᴷᴼᴸ'],
  ['orcin', '虎鲸ᴼᶜ', '兽ᴼᴿ'],
  ['grosulari', '醋栗ᴳᴸ', '木ᴳˢ']]) {
  assert.deepEqual(forward.items.filter(item => item.sourceRoot === root).map(item => item.body), [body]);
  for (const key of [body, historical]) {
    assert.deepEqual(reverse.items.filter(item => item.body === key).map(item => item.root), [currentOwner(key, root)]);
  }
  const item = (owner, key) => ({prefix: owner, sourceRoot: owner, body: key});
  assert.deepEqual(buildReverseItems([item(root, historical)]).map(row => row.body), [historical]);
  assert.throws(() => buildReverseItems([item(root, body), item('another', historical)]), /conflicts/);
}
for (const [key, owner] of [['雪松','cedr'], ['盐ᴴ','halo'], ['植ᶠ','fit'], ['爵','baron'], ['堤','dig'], ['堤ᴳ̂','g^et'], ['堤ᴹ','mole'], ['兽ᴷᵀ','kironekt'], ['兽ᴼᵀ','orikterop'], ['草ᴷᶠ','krozofor'], ['狐','vulp'], ['狐ᴵ','izatis'], ['虎鲸','ork'], ['醋栗','rib'], ['醋栗ᴳ','gros'], ['科ᴬ','ac'], ['柴','alumet'], ['自ᴬ主义','au^tism']]) {
  assert.deepEqual(reverse.items.filter(item => item.body === key).map(item => item.root), [owner]);
}
