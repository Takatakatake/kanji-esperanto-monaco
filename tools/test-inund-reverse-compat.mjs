import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';
const all=JSON.parse(await fs.readFile(new URL('../all.json',import.meta.url),'utf8'));
const reverse=JSON.parse(await fs.readFile(new URL('../data/reverse.json',import.meta.url),'utf8'));
const item=(body,sourceRoot='inund')=>({body,sourceRoot,prefix:sourceRoot});
assert.deepEqual(buildReverseItems([item('淹')]).map(x=>x.body),['淹']);
assert.deepEqual(buildReverseItems([item('custom')]).map(x=>x.body),['custom']);
assert.deepEqual(buildReverseItems([item('洪')]).map(x=>x.body).sort(),['洪','淹'].sort());
assert.equal(buildReverseItems([item('洪'),item('淹')]).length,2);
assert.throws(()=>buildReverseItems([item('洪'),item('淹','other')]),/conflicts/);
assert.throws(()=>buildReverseItems([item('洪'),item(' 洪 ',' inund ')]),/Expected one/);
assert.deepEqual(buildReverseItems([item('洪ᴰ','diluv')]).map(x=>x.body),['洪ᴰ']);
for(const [root,body] of [['inund','洪'],['diluv','洪ᴰ'],['inteligent','智ᴵᴳ'],['intelekt','智ᴵ'],['sprit','智ˢᴾ'],['admir','赏'],['aprez','赏ᴬᴾ'],['pivot','轴ᴾ'],['piruet','旋ᴾ']]){
 assert.deepEqual(all.items.filter(x=>x.sourceRoot===root).map(x=>x.body),[body]);
 assert.deepEqual(reverse.items.filter(x=>x.body===body).map(x=>x.root),[root]);
}
assert.deepEqual(reverse.items.filter(x=>x.body==='淹').map(x=>x.root),['inund']);
assert.deepEqual(reverse.items.filter(x=>x.body==='聪').map(x=>x.root),['inteligent']);
assert.deepEqual(all.items.filter(x=>x.sourceRoot==='nefrit').map(x=>x.body),['肾ᴺ炎ᵀ']);
assert.deepEqual(reverse.items.filter(x=>x.body==='软玉ᴺ').map(x=>x.root),['nefrit']);
console.log('PASS: adopted 洪 owner transfer, safe 淹 alias, no conflicting diluv alias, preserved inteligent and other current owners.');
