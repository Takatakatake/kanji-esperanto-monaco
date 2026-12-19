import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const antiSeries = JSON.parse(await fs.readFile(new URL('../data/anti-series-20261219.json', import.meta.url), 'utf8')).changes;
const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
const changes = [["antifraz", "反ᴬ句", "抗ᴬ句"], ["hemion", "驴ᴴ", "马ᴴ"], ["kulan", "驴ᴷᴸ", "马ᴷ"]];
for (const [root, current, old] of changes) {
  assert.deepEqual(forward.items.filter(item => item.sourceRoot === root).map(item => item.body), [antiSeries[root]?.current ?? current]);
  for (const key of [current, old]) {
    assert.deepEqual(reverse.items.filter(item => item.body === key).map(item => item.root), [root]);
  }
  const item = (owner, body) => ({prefix: owner, sourceRoot: owner, body});
  const synthetic = buildReverseItems([item(root, "custom")]);
  assert.deepEqual(synthetic.map(row => row.body), ["custom"]);
  assert.throws(() => buildReverseItems([item(root, current), item('another', old)]), /conflicts/);
}
const neighbours = [["句", "fraz"], ["反ᴬ", "ant"], ["抗ᴬ", "anti"], ["驴", "azen"], ["马ᴼ", "onagr"], ["马ᴹ", "mul"], ["马", "ĉeval"], ["慢", "kronik"]];
for (const [body, root] of neighbours) {
  assert.deepEqual(reverse.items.filter(item => item.body === body).map(item => item.root), [root]);
}
