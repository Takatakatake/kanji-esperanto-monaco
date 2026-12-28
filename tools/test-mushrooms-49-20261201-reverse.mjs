import {currentBody, currentOwner} from './current-readings.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
const changes = [
  ["agarik", "茸", "菌ᴬᴳ"],
  ["macutak", "松茸", "菌ᴹᵀ"],
  ["amanit", "茸ᴬᴹ", "鹅膏"],
  ["bolet", "茸ᴮ", "菇"],
  ["kantarel", "茸ᴷᴺ", "鸡油菌"],
  ["ŝitak", "茸ˢ̂", "菌ˢ̂"],
  ["tremel", "茸ᵀᴹ", "菌ᵀᴹ"],
  ["meruli", "茸ᴹᴸ", "菌ᴹᴸ"],
  ["kortici", "茸ᴷᴿ", "菌ᴷᴿ"],
  ["armilari", "茸ᴬᴿ", "菌ᴬᴿ"],
  ["astre", "茸ᴬ", "菌ᴬ"],
  ["boviste", "茸ᴮⱽ", "菌ᴮⱽ"],
  ["entolom", "茸ᴱᴺ", "菌ᴱᴺ"],
  ["fistulin", "茸ᶠᵀ", "菌ᶠᵀ"],
  ["foliot", "茸ᶠᴸ", "菌ᶠᴸ"],
  ["geastr", "茸ᴳ", "菌ᴳ"],
  ["giromitr", "茸ᴳᴿ", "菌ᴳᴿ"],
  ["helvel", "茸ᴴᴸ", "菌ᴴᴸ"],
  ["hidn", "茸ᴴ", "菌ᴴ"],
  ["hifolom", "茸ᴴᶠ", "菌ᴴᶠ"],
  ["higrocib", "茸ᴴᴳ", "菌ᴴᴳ"],
  ["higrofor", "茸ᴴᴿ", "菌ᴴᴿ"],
  ["inocib", "茸ᴵ", "菌ᴵ"],
  ["klatr", "茸ᴷ", "菌ᴷ"],
  ["klavari", "茸ᴷⱽ", "菌ᴷⱽ"],
  ["klitocib", "茸ᴷᴸ", "菌ᴷᴸ"],
  ["kolibi", "茸ᴷᴮ", "菌ᴷᴮ"],
  ["kopren", "茸ᴷᴾ", "菌ᴷᴾ"],
  ["kortinari", "茸ᴷᴼ", "菌ᴷᴼ"],
  ["kraterel", "茸ᴷᵀ", "菌ᴷᵀ"],
  ["lakari", "茸ᴸ", "菌ᴸ"],
  ["laktari", "茸ᴸᴿ", "菌ᴸᴿ"],
  ["lepiot", "茸ᴸᴾ", "菌ᴸᴾ"],
  ["lepist", "茸ᴸˢ", "菌ᴸˢ"],
  ["likoperd", "茸ᴸᴷ", "菌ᴸᴷ"],
  ["marasmi", "茸ᴹˢ", "菌ᴹˢ"],
  ["morkel", "茸ᴹᴷ", "菌ᴹᴷ"],
  ["paksil", "茸ᴾᴷ", "菌ᴾᴷ"],
  ["peziz", "茸ᴾ", "菌ᴾ"],
  ["pleu^rot", "茸ᴾᵁ̆", "菌ᴾᵁ̆"],
  ["plute", "茸ᴾᴸ", "菌ᴾᴸ"],
  ["polipor", "茸ᴾᴾ", "菌ᴾᴾ"],
  ["rusul", "茸ᴿ", "菌ᴿ"],
  ["strofari", "茸ˢᵀ", "菌ˢᵀ"],
  ["trikolom", "茸ᵀᴷ", "菌ᵀᴷ"],
  ["truf", "茸ᵀ", "菌ᵀ"],
  ["volvariel", "茸ⱽᴸ", "菌ⱽᴸ"],
  ["c^ampinjon", "茸ᶜ̂", "菌ᶜ̂"],
  ["micen", "茸ᴹᴺ", "菌ᴹᴺ"],
];
for (const [root, current, old] of changes) {
  assert.deepEqual(forward.items.filter(item => item.sourceRoot === root).map(item => item.body), [currentBody(root, current)]);
  for (const key of [current, old]) {
    assert.deepEqual(reverse.items.filter(item => item.body === key).map(item => item.root), [currentOwner(key, root)]);
  }
  const item = (owner, body) => ({prefix: owner, sourceRoot: owner, body});
  assert.deepEqual(buildReverseItems([item(root, old)]).map(row => row.body), [old]);
  assert.throws(() => buildReverseItems([item(root, current), item('another', old)]), /conflicts/);
}
const neighbours = [
  ["菌", "fung"],
  ["菌ˢ", "serpul"],
  ["木耳", "au^rikulari"],
  ["菌丝", "hif"],
  ["菌丝体", "miceli"],
];
for (const [body, root] of neighbours) {
  assert.deepEqual(reverse.items.filter(item => item.body === body).map(item => item.root), [currentOwner(body, root)]);
}
