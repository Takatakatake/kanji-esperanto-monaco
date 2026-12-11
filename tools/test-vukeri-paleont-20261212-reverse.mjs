import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
const changes = [["vukeri", "丝虫ⱽ", "虫ⱽᴷ"], ["paleont", "古ᴾ在ᴼ", "古ᴾᴺ"], ["paleontolog", "古ᴾ在ᴼ学家", "古ᴾᴺ学家"], ["paleontologi", "古ᴾ在ᴼ学ᴸᴳ", "古ᴾᴺ学ᴸᴳ"]];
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
// Raw spellings produced by explicit root input in the fixed edition.
for (const [body, root] of [['古学ᴾ','paleontologi'], ['古学家ᴾ','paleontolog']]) {
  assert.deepEqual(reverse.items.filter(item => item.body === body).map(item => item.root), [root]);
}
const neighbours = [["丝虫", "filari"], ["虫ⱽ", "verm"], ["标ᴱ", "etiked"], ["宣ᴿ", "reklam"], ["古ᴾ", "paleo"]];
for (const [body, root] of neighbours) {
  assert.deepEqual(reverse.items.filter(item => item.body === body).map(item => item.root), [root]);
}
