import {currentOwner} from './current-readings.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
const changes = [["katokal", "蛾ᴷ", "虫ᴷᵀ"], ["kamerops", "棕ᴷ", "木ᴷᴬᴹ"], ["ele", "油棕", "木ᴱᴸ"], ["veter", "天气", "气ⱽ"], ["stratus", "层ˢ", "层云"]];
for (const [root, current, old] of changes) {
  assert.deepEqual(forward.items.filter(item => item.sourceRoot === root).map(item => item.body), [current]);
  for (const key of [current, old]) {
    assert.deepEqual(reverse.items.filter(item => item.body === key).map(item => item.root), [currentOwner(key, root)]);
  }
  const item = (owner, body) => ({prefix: owner, sourceRoot: owner, body});
  const synthetic = buildReverseItems([item(root, "custom")]);
  assert.deepEqual(synthetic.map(row => row.body), ["custom"]);
  assert.throws(() => buildReverseItems([item(root, current), item('another', old)]), /conflicts/);
}
const neighbours = [["层", "etaĝ"], ["草ᴬᴸᴼ", "alokazi"], ["蛾", "mote"], ["棕", "palm"], ["天", "paradiz"], ["气", "aer"], ["积ᴷ", "kumulus"], ["卷ᶜ", "cirus"]];
for (const [body, root] of neighbours) {
  assert.deepEqual(reverse.items.filter(item => item.body === body).map(item => item.root), [root]);
}
