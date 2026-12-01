import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';
const all=JSON.parse(await fs.readFile(new URL('../all.json',import.meta.url),'utf8'));
const reverse=JSON.parse(await fs.readFile(new URL('../data/reverse.json',import.meta.url),'utf8'));
const item=(body,sourceRoot='admir')=>({body,sourceRoot,prefix:sourceRoot});
assert.deepEqual(buildReverseItems([item('佩')]).map(x=>x.body),['佩']);
assert.deepEqual(buildReverseItems([item('custom')]).map(x=>x.body),['custom']);
assert.deepEqual(buildReverseItems([item('赏')]).map(x=>x.body).sort(),['赏','佩'].sort());
assert.equal(buildReverseItems([item('赏'),item('佩')]).length,2);
assert.throws(()=>buildReverseItems([item('赏'),item('佩','other')]),/conflicts/);
assert.throws(()=>buildReverseItems([item('赏'),item(' 赏 ',' admir ')]),/Expected one/);
assert.deepEqual(buildReverseItems([item('赏ᴬᴾ','aprez')]).map(x=>x.body),['赏ᴬᴾ']);
for(const [root,body] of [['admir','赏'],['aprez','赏ᴬᴾ'],['aprec','赏ᴬᶜ'],['pivot','轴ᴾ'],['piruet','旋ᴾ']]){
 assert.deepEqual(all.items.filter(x=>x.sourceRoot===root).map(x=>x.body),[body]);
 assert.deepEqual(reverse.items.filter(x=>x.body===body).map(x=>x.root),[root]);
}
assert.deepEqual(reverse.items.filter(x=>x.body==='佩').map(x=>x.root),['admir']);
assert.deepEqual(all.items.filter(x=>x.sourceRoot==='nefrit').map(x=>x.body),['肾ᴺ炎ᵀ']);
assert.deepEqual(reverse.items.filter(x=>x.body==='软玉ᴺ').map(x=>x.root),['nefrit']);
console.log('PASS: admir ownership, nonconflicting alias, custom input guard, unrelated current and mineral assignments.');
