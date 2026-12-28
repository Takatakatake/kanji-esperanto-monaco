import {currentBody, currentOwner} from './current-readings.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
const changes = [["fonograf", "声ᶠᴼ记ᴳ", "声ᶠ"], ["magnetofon", "磁声ᶠᴼ", "磁ᴹᶠ"]];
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
const neighbours = [["声", "son"], ["响", "sonor"], ["磁", "magnet"], ["记ᴳ", "graf"], ["借", "prunt"], ["信受", "kredit"], ["三叶ᴸ虫", "trilobit"], ["微信受", "mikrokredit"], ["散信受", "diskredit"], ["声ᶠᴼ", "fon"], ["响ᶠ", "fon"], ["底ᶠᴼ", "fon"], ["贷", "kredit"], ["三叶ᴸ受", "trilobit"]];
for (const [body, root] of neighbours) {
  assert.deepEqual(reverse.items.filter(item => item.body === body).map(item => item.root), [currentOwner(body, root)]);
}
