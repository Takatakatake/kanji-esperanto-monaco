import {currentBody, currentOwner} from './current-readings.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
const changes = [["sorp", "果ˢᴿ", "木ˢ"], ["okrom", "轻木", "木ᴼᴷ"], ["orikterop", "土豚", "兽ᴼᵀ"], ["orikteropod", "土豚ᴼᴰ", "兽ᴼᴰ"], ["pulmonari", "肺草", "草ᴾᵁᴸᴹ"], ["linc^", "私刑", "刑ᴸ"]];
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
const neighbours = [["果", "frukt"], ["果ˢ", "silikv"], ["草ᴬᴸᴼᴾ", "alopekur"], ["木", "lign"], ["兽", "best"], ["草", "herb"], ["刑", "kriminal"]];
for (const [body, root] of neighbours) {
  assert.deepEqual(reverse.items.filter(item => item.body === body).map(item => item.root), [currentOwner(body, root)]);
}
