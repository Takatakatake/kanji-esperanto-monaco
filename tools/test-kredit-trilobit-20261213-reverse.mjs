import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
const changes = [["kredit", "信受", "贷"], ["trilobit", "三叶ᴸ虫", "三叶ᴸ受"]];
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
const neighbours = [["信", "kred"], ["受", "it"], ["借", "prunt"], ["信任", "akredit"], ["微信受", "mikrokredit"], ["散信受", "diskredit"], ["叶ᴸ", "lob"], ["虫", "insekt"], ["三", "tri"]];
for (const [body, root] of neighbours) {
  assert.deepEqual(reverse.items.filter(item => item.body === body).map(item => item.root), [root]);
}
