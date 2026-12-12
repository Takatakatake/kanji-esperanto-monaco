import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
const changes = [["inĝenier", "技师", "技ᴵ"], ["sakarid", "蔗子", "糖ˢᴰ"]];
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
const neighbours = [["技", "teknik"], ["师", "majstr"], ["糖", "suker"], ["子ᴬ", "atom"], ["子叶", "kotiledon"], ["子宫", "uter"], ["叶", "foli"], ["宫", "palac"], ["奇ᴹ", "mirakl"], ["蔗", "sakar"], ["蔗糖ᴼ", "sakaroz"], ["子", "id"], ["单蔗子", "monosakarid"], ["二ᴰᴵ蔗子", "disakarid"], ["三蔗子", "trisakarid"], ["多ᴾ蔗子", "polisakarid"]];
for (const [body, root] of neighbours) {
  assert.deepEqual(reverse.items.filter(item => item.body === body).map(item => item.root), [root]);
}
