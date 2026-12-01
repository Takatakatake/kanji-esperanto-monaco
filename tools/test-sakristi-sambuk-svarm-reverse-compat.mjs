import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';
const all=JSON.parse(await fs.readFile(new URL('../all.json',import.meta.url),'utf8'));
const reverse=JSON.parse(await fs.readFile(new URL('../data/reverse.json',import.meta.url),'utf8'));
for(const [root,newBody,oldBody] of [['sakristi','圣器室','圣器'],['sambuk','接骨木','接骨'],['svarm','群ˢ','拥']]){
 const item=(body,sourceRoot=root)=>({body,sourceRoot,prefix:sourceRoot});
 assert.deepEqual(buildReverseItems([item(oldBody)]).map(x=>x.body),[oldBody]);
 assert.deepEqual(buildReverseItems([item('custom')]).map(x=>x.body),['custom']);
 assert.deepEqual(buildReverseItems([item(newBody)]).map(x=>x.body).sort(),[newBody,oldBody].sort());
 assert.equal(buildReverseItems([item(newBody),item(oldBody)]).length,2);
 assert.throws(()=>buildReverseItems([item(newBody),item(oldBody,'other')]),/conflicts/);
 assert.throws(()=>buildReverseItems([item(newBody),item(' '+newBody+' ',' '+root+' ')]),/Expected one/);
 assert.deepEqual(all.items.filter(x=>x.sourceRoot===root).map(x=>x.body),[newBody]);
 assert.deepEqual(reverse.items.filter(x=>x.body===oldBody).map(x=>x.root),[root]);
 assert.deepEqual(reverse.items.filter(x=>x.body===newBody).map(x=>x.root),[root]);
}
for(const [root,body] of [['triumf','凯'],['ar','群'],['greg','群ᴳ'],['hord','群ᴴ'],['sankt','圣'],['uj','器'],['ĉambr','室'],['lign','木'],['gajn','获ᴳ'],['masaĝ','揉ᴹ'],['paŭz','停ᴾ'],['inund','洪'],['diluv','洪ᴰ']]){
 assert.deepEqual(all.items.filter(x=>x.sourceRoot===root&&x.body===body).map(x=>x.body),[body]);
 assert.deepEqual(reverse.items.filter(x=>x.body===body).map(x=>x.root),[root]);
}
assert.deepEqual(reverse.items.filter(x=>x.body==='软玉ᴺ').map(x=>x.root),['nefrit']);
assert.deepEqual(reverse.items.filter(x=>x.body==='胞ˢ').map(x=>[x.root,x.priority]),[['sor',1]]);
assert.deepEqual(all.items.filter(x=>x.sourceRoot==='ar'&&x.body==='亩').map(x=>[x.body,x.type,x.priority]),[['亩','amb',1]]);
console.log('PASS: sakristi/sambuk/svarm current and safe old keys; triumf and shared owners preserved.');
