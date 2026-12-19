import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const antiSeries = JSON.parse(await fs.readFile(new URL('../data/anti-series-20261219.json', import.meta.url), 'utf8')).changes;
const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
const changes = [["tenebri", "甲ᵀ", "虫ᵀᴺ"], ["cerambik", "甲ᶜᴿ", "虫ᶜᴹ"], ["drozofil", "蝇ᴰ", "虫ᴰᶻ"], ["tang", "摇ᵀ", "颠"], ["beladon", "茄ᴮ", "颠ᴮ"], ["atrop", "茄ᴬᵀ", "颠ᴬ"], ["antipartikl", "反ᴬ粒ᴾ", "抗ᴬ粒ᴾ"], ["antikorpuskl", "反ᴬ粒ᴷ", "抗ᴬ粒ᴷ"], ["antineu^trin", "反ᴬ中微子", "抗ᴬ中微子"], ["antitez", "反ᴬ题ᵀᶻ", "抗ᴬ题ᵀᶻ"], ["antipod", "反ᴬ足ᴾᴼ", "抗ᴬ足ᴾᴼ"], ["antiproton", "反ᴬ质子子ᴼ", "抗ᴬ质子子ᴼ"]];
for (const [root, current, old] of changes) {
  assert.deepEqual(forward.items.filter(item => item.sourceRoot === root).map(item => item.body), root === 'tang' ? [current, '舞ᵀ'] : [antiSeries[root]?.current ?? current]);
  for (const key of [current, old]) {
    assert.deepEqual(reverse.items.filter(item => item.body === key).map(item => item.root), [root]);
  }
  const item = (owner, body) => ({prefix: owner, sourceRoot: owner, body});
  const synthetic = buildReverseItems([item(root, "custom")]);
  assert.deepEqual(synthetic.map(row => row.body), ["custom"]);
  assert.throws(() => buildReverseItems([item(root, current), item('another', old)]), /conflicts/);
}
const neighbours = [["反ᴬ", "ant"], ["舞ᵀ", "tang"], ["茄", "tomat"], ["摇", "sku"], ["茄ᴬ", "alkekeng"], ["抗ᴬ", "anti"], ["甲", "kiras"], ["甲ᶜ", "cetoni"], ["蝇", "muŝ"], ["舞", "danc"], ["反ᴬ中ᴺᴱ子ᴼ", "antineu^tron"], ["反ᴬ中子ᴺ", "antineu^tron"], ["反ᴬ质ᴹ", "antimateri"]];
for (const [body, root] of neighbours) {
  assert.deepEqual(reverse.items.filter(item => item.body === body).map(item => item.root), [root]);
}
