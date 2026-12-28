import {currentBody, currentOwner} from './current-readings.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
const changes = [["termometr", "热ᵀ计ᴹ", "计ᵀ"], ["safran", "西红花", "藏红花"], ["fonetik", "音ᶠᴼ学ᴵ", "音ᶠ"]];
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
const neighbours = [["汇ᴷ", "kambi"], ["汇", "trat"], ["热ᵀ", "term"], ["温", "temperatur"], ["米", "metr"], ["计", "statistik"], ["音ᶠᴼ", "fonet"], ["音", "prononc"], ["学ᴵ", "ik"], ["学", "lern"], ["西", "okcident"], ["花", "flor"], ["红", "ruĝ"], ["藏", "kaŝ"], ["三色ᴷᴵ", "trikromi"], ["计ᴹ", "metr"]];
for (const [body, root] of neighbours) {
  assert.deepEqual(reverse.items.filter(item => item.body === body).map(item => item.root), [currentOwner(body, root)]);
}
