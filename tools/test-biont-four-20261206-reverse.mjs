import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
const changes = [["biont", "生ᴮᴵ在ᴼ", "生ᴮᴵ将"], ["verbezen", "菊ⱽᶻ", "草ⱽᶻ"], ["kokcinel", "甲ᴷᴷ", "虫ᴷᶜ"], ["izopropil", "异丙", "等丙"]];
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
const neighbours = [["锅ᴿ", "retort"], ["异", "fremd"], ["丙", "propil"], ["在ᴼ", "ont"], ["将", "ont"], ["等ᴵ", "izo"], ["基", "baz"]];
for (const [body, root] of neighbours) {
  assert.deepEqual(reverse.items.filter(item => item.body === body).map(item => item.root), [root]);
}

const forms = {"异ᴵ丙基": "izopropil", "等ᴵ丙基": "izopropil", "异丙基": "fremdpropil"};
for (const [body, root] of Object.entries(forms)) {
  assert.deepEqual(reverse.items.filter(item => item.body === body).map(item => item.root), [root]);
  assert.ok(!forward.items.some(item => item.body === body));
}
