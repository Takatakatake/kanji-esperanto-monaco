import {currentOwner} from './current-readings.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
const changes = [["tadorn", "鸭ᵀ", "鸟ᵀᴰ"], ["somateri", "鸭ˢ", "鸟ˢᴹ"], ["melopsitak", "鹦ᴹ", "鸟ᴹᴸ"], ["akantias", "鲨ᴬ", "鱼ᴬᴷ"], ["falen", "蛾ᶠ", "虫ᶠᴸ"], ["zigen", "蛾ᶻ", "虫ᶻ"], ["kopris", "甲ᴷᴾ", "虫ᴷᴾ"], ["saturni", "蛾ˢᵀ", "虫ˢᵀ"], ["cicindel", "甲ᶜᶜ", "虫ᶜᶜ"], ["nekrofor", "甲ᴺ", "虫ᴺᴷ"], ["termoreguligil", "热ᵀ规使具", "热规使具"]];
for (const [root, current, old] of changes) {
  assert.deepEqual(forward.items.filter(item => item.sourceRoot === root).map(item => item.body), [current]);
  for (const key of [current, old]) {
    assert.deepEqual(reverse.items.filter(item => item.body === key).map(item => item.root), [key === '鱼ᴬᴷ' ? 'arkiteu^t' : currentOwner(key, root)]);
  }
  const item = (owner, body) => ({prefix: owner, sourceRoot: owner, body});
  const synthetic = buildReverseItems([item(root, "custom")]);
  assert.deepEqual(synthetic.map(row => row.body), ["custom"]);
  assert.throws(() => buildReverseItems([item(root, current), item('another', old)]), /conflicts/);
}
const neighbours = [["鸭", "anas"], ["鸟", "bird"], ["鱼", "fiŝ"], ["热", "hejt"], ["使", "ig"], ["具", "il"], ["虫", "insekt"], ["甲", "kiras"], ["蛾", "mote"], ["鹦", "papag"], ["规", "regul"], ["鲨", "ŝark"], ["热ᵀ", "term"], ["热ᵀ规使", "termoregulig"], ["蛾ˢ", "sfing"], ["热ᵀ计ᴹ", "termometr"]];
for (const [body, root] of neighbours) {
  assert.deepEqual(reverse.items.filter(item => item.body === body).map(item => item.root), [root]);
}
