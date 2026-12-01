import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
const changes = [
  ["kastane", "栗ᴷˢ", "木ᴷᴬˢ"],
  ["hipermetrop", "远视", "远ᴴ"],
  ["kalson", "内裤", "裤ᴷ"],
  ["streptopeli", "鸽ˢ", "鸟ˢᴱ"],
];
for (const [root, current, old] of changes) {
  assert.deepEqual(forward.items.filter(item => item.sourceRoot === root).map(item => item.body), [current]);
  for (const key of [current, old]) {
    assert.deepEqual(reverse.items.filter(item => item.body === key).map(item => item.root), [root]);
  }
  const item = (owner, body) => ({prefix: owner, sourceRoot: owner, body});
  assert.deepEqual(buildReverseItems([item(root, old)]).map(row => row.body), [old]);
  assert.throws(() => buildReverseItems([item(root, current), item('another', old)]), /conflicts/);
}
const neighbours = [
  ["栗", "kaŝtan"],
  ["栗ᴹ", "maron"],
  ["鸽", "kolomb"],
  ["鸽ᵀ", "turt"],
  ["近ᴹ", "miop"],
  ["座ᵀ", "tron"],
  ["视", "televid"],
  ["裤", "pantalon"],
];
for (const [body, root] of neighbours) {
  assert.deepEqual(reverse.items.filter(item => item.body === body).map(item => item.root), [root]);
}
