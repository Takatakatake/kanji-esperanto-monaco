import {currentBody, currentOwner} from './current-readings.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
const changes = [["latir", "豆ᴸᵀ", "香豌豆"], ["polikromi", "多ᴾ色ᴷᴵ", "彩ᴾ"], ["feminism", "女ᶠᴱ主义", "女ᶠ"], ["marki", "边区", "疆"], ["oniks", "玉ᴼ", "玛瑙"], ["lukt", "斗", "搏"], ["astronomi", "星ᴬ学ᴺ", "天ᴬ"]];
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
const neighbours = [["豆", "fab"], ["豆ᴸ", "legumen"], ["玉", "gem"], ["多ᴾ", "poli"], ["标ᴹ", "mark"], ["区", "region"], ["边", "rand"], ["天", "paradiz"], ["三色ᴷᴵ", "trikromi"], ["星ᴬ", "astr"], ["学ᴺ", "nomi"]];
for (const [body, root] of neighbours) {
  assert.deepEqual(reverse.items.filter(item => item.body === body).map(item => item.root), [currentOwner(body, root)]);
}
