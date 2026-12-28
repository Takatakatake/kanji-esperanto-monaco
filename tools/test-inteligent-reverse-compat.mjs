import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';
const all=JSON.parse(await fs.readFile(new URL('../all.json',import.meta.url),'utf8'));
const reverse=JSON.parse(await fs.readFile(new URL('../data/reverse.json',import.meta.url),'utf8'));
const item=(body,sourceRoot='inteligent')=>({body,sourceRoot,prefix:sourceRoot});
assert.deepEqual(buildReverseItems([item('聪')]).map(x=>x.body),['聪']);
assert.deepEqual(buildReverseItems([item('custom')]).map(x=>x.body),['custom']);
assert.deepEqual(buildReverseItems([item('智ᴵᴳ')]).map(x=>x.body).sort(),['智ᴵᴳ','聪'].sort());
assert.equal(buildReverseItems([item('智ᴵᴳ'),item('聪')]).length,2);
assert.throws(()=>buildReverseItems([item('智ᴵᴳ'),item('聪','other')]),/conflicts/);
assert.throws(()=>buildReverseItems([item('智ᴵᴳ'),item(' 智ᴵᴳ ',' inteligent ')]),/Expected one/);
for(const [root,body] of [['inteligent','智ᴵᴳ'],['intelekt','智ᴵ'],['sprit','智ˢᴾ'],['teozof','神ᵀ智'],['inund','洪'],['diluv','洪ᴰ'],['admir','赏'],['aprez','赏ᴬᴾ'],['pivot','轴ᴾ'],['piruet','旋ᴾ']]){
 assert.deepEqual(all.items.filter(x=>x.sourceRoot===root).map(x=>x.body),[body]);
 assert.deepEqual(reverse.items.filter(x=>x.body===body).map(x=>x.root),[root]);
}
assert.deepEqual(reverse.items.filter(x=>x.body==='聪').map(x=>x.root),['inteligent']);
assert.deepEqual(all.items.filter(x=>x.sourceRoot==='nefrit').map(x=>x.body),['肾ᴺ炎ᵀ']);
assert.deepEqual(reverse.items.filter(x=>x.body==='软玉ᴺ').map(x=>x.root),['nefrit']);
console.log('PASS: inteligent shared identifier, safe old alias, current unchanged owners, mineral sense.');
assert.deepEqual(reverse.items.filter(x=>x.body==='神智').map(x=>x.root),['teozof']);
