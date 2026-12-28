import {currentBody, currentOwner} from './current-readings.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const antiSeries = JSON.parse(await fs.readFile(new URL('../data/anti-series-20261219.json', import.meta.url), 'utf8')).changes;
const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
const changes = [["megateri", "巨ᴹᴱ兽ᵀ", "兽ᴹᴳ"], ["karab", "甲ᴷᴮ", "虫ᴷᴮ"], ["elafr", "甲ᴱ", "虫ᴱᶠ"], ["veŝt", "衣ⱽˢ̂", "坎"], ["telegraf", "远记ᴳ", "报ᵀ"], ["anobi", "甲ᴬ", "虫ᴬᴺ"], ["antinomi", "反ᴬ律ᴺ", "抗ᴬ律ᴺ"], ["lamn", "鲨ᴸ", "鱼ᴸᴹ"]];
for (const [root, current, old] of changes) {
  assert.deepEqual(forward.items.filter(item => item.sourceRoot === root).map(item => item.body), [currentBody(root, antiSeries[root]?.current ?? current)]);
  for (const key of [current, old]) {
    assert.deepEqual(reverse.items.filter(item => item.body === key).map(item => item.root), [currentOwner(key, root)]);
  }
  const item = (owner, body) => ({prefix: owner, sourceRoot: owner, body});
  const synthetic = buildReverseItems([item(root, "custom")]);
  assert.deepEqual(synthetic.map(row => row.body), ["custom"]);
  assert.throws(() => buildReverseItems([item(root, current), item('another', old)]), /conflicts/);
}
const neighbours = [["衣", "vest"], ["甲", "kiras"], ["甲ᴷᴸ", "koleopter"], ["甲ᴷᴹ", "kalosom"], ["兽ᵀ", "teri"], ["兽", "best"], ["鲨", "ŝark"], ["鲨ˢ", "skval"], ["虫", "insekt"], ["远", "tele"], ["记ᴳ", "graf"], ["巨ᴹᴱ声ᶠᴼ", "megafon"], ["巨ᴹᴱ石ᴸᵀ", "megalit"], ["巨ᴹᴱ", "mega"]];
for (const [body, root] of neighbours) {
  assert.deepEqual(reverse.items.filter(item => item.body === body).map(item => item.root), [currentOwner(body, root)]);
}
