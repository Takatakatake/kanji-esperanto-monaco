import {currentBody, currentOwner} from './current-readings.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
const changes = [["geotrup", "甲ᴳ", "虫ᴳ"], ["izopropil", "等丙", "异丙"]];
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
const neighbours = [["甲", "kiras"], ["等ᴵ", "izo"], ["鱼ᴷᴹ", "kalmar"], ["等ᴵ亮ᴸ", "izoleu^cin"], ["超ᴹ稳", "metastabil"], ["甲ᴷᴷ", "kokcinel"]];
for (const [body, root] of neighbours) {
  assert.deepEqual(reverse.items.filter(item => item.body === body).map(item => item.root), [currentOwner(body, root)]);
}

const forms = {"异ᴵ丙基": "izopropil", "等ᴵ丙基": "izopropil", "异丙基": "fremdpropil", "等丙基": "egalpropil"};
for (const [body, root] of Object.entries(forms)) {
  assert.deepEqual(reverse.items.filter(item => item.body === body).map(item => item.root), [currentOwner(body, root)]);
  assert.ok(!forward.items.some(item => item.body === body));
}
