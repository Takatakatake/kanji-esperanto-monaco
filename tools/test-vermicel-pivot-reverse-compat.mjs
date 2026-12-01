import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { buildReverseItems } from './generate-reverse-index.mjs';
const all=JSON.parse(await fs.readFile(new URL('../all.json',import.meta.url),'utf8'));
const reverse=JSON.parse(await fs.readFile(new URL('../data/reverse.json',import.meta.url),'utf8'));
for(const [root,body,oldBody,prefix] of [['vermic^el','细面','粉丝','vermicxel'],['piruet','旋ᴾ','旋ᴾᴿ','piruet']]){
 const item=(b=body,r=root,p=prefix)=>({body:b,sourceRoot:r,prefix:p});
 assert.deepEqual(buildReverseItems([item(oldBody)]).map(x=>x.body),[oldBody]);
 assert.deepEqual(buildReverseItems([item('custom')]).map(x=>x.body),['custom']);
 assert.deepEqual(buildReverseItems([item()]).map(x=>x.body).sort(),[body,oldBody].sort());
 for(const b of [oldBody,` ${oldBody} `])assert.throws(()=>buildReverseItems([item(),item(b,'other')]),/conflicts/);
 assert.throws(()=>buildReverseItems([item(),item(` ${body} `,` ${root} `)]),/Expected one/);
 assert.deepEqual(buildReverseItems([item(),item(oldBody)]).map(x=>x.body).sort(),[body,oldBody].sort());
 assert.deepEqual(all.items.filter(x=>x.sourceRoot===root).map(x=>x.body),[body]);
 assert.deepEqual(reverse.items.filter(x=>x.root===root).map(x=>x.body).sort(),[body,oldBody].sort());
}
assert.deepEqual(buildReverseItems([{body:'轴ᴾ',sourceRoot:'pivot',prefix:'pivot'}]).map(x=>x.body),['轴ᴾ']);
assert.deepEqual(reverse.items.filter(x=>x.body==='旋ᴾ').map(x=>x.root),['piruet']);
assert.deepEqual(reverse.items.filter(x=>x.body==='轴ᴾ').map(x=>x.root),['pivot']);
assert.deepEqual(all.items.filter(x=>x.sourceRoot==='s^utr').map(x=>x.body),['百叶窗']);
assert.deepEqual(all.items.filter(x=>x.sourceRoot==='nefrit').map(x=>x.body),['肾ᴺ炎ᵀ']);
assert.deepEqual(reverse.items.filter(x=>x.body==='软玉ᴺ').map(x=>x.root),['nefrit']);
console.log('PASS: approved assignments, safe former complete keys, ownership transfer, custom inputs and mineral sense preserved.');
