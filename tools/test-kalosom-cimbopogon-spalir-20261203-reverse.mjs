import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
const changes = [["kalosom", "甲ᴷᴹ", "虫ᴷᴸ"], ["cimbopogon", "香茅ᶜᴹ", "草ᶜᴮ"], ["spalir", "列ˢᴾ", "系ˢᴾ"]];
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
const neighbours = [["甲ᴷᴸ", "koleopter"], ["甲", "kiras"], ["甲ˢ", "skarab"], ["甲ᴹᴸ", "melolont"], ["香茅", "citronel"], ["茅", "espart"], ["茅ᴬ", "alf"], ["列", "vic"], ["列ˢ", "seri"], ["列ᴾ", "procesi"], ["系", "sistem"]];
for (const [body, root] of neighbours) {
  assert.deepEqual(reverse.items.filter(item => item.body === body).map(item => item.root), [root]);
}
