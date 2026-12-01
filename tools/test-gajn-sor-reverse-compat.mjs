import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';
const all=JSON.parse(await fs.readFile(new URL('../all.json',import.meta.url),'utf8'));
const reverse=JSON.parse(await fs.readFile(new URL('../data/reverse.json',import.meta.url),'utf8'));
for(const [root,newBody,oldBody] of [['gajn','获ᴳ','赢'],['sor','升ˢ','腾']]){
 const item=(body,sourceRoot=root)=>({body,sourceRoot,prefix:sourceRoot});
 assert.deepEqual(buildReverseItems([item(oldBody)]).map(x=>x.body),[oldBody]);
 assert.deepEqual(buildReverseItems([item('custom')]).map(x=>x.body),['custom']);
 assert.deepEqual(buildReverseItems([item(newBody)]).map(x=>x.body).sort(),[newBody,oldBody].sort());
 assert.equal(buildReverseItems([item(newBody),item(oldBody)]).length,2);
 assert.throws(()=>buildReverseItems([item(newBody),item(oldBody,'other')]),/conflicts/);
 assert.throws(()=>buildReverseItems([item(newBody),item(' '+newBody+' ',' '+root+' ')]),/Expected one/);
 assert.deepEqual(all.items.filter(x=>x.sourceRoot===root && x.type!=='sep').map(x=>x.body),[newBody]);
 assert.deepEqual(reverse.items.filter(x=>x.body===oldBody).map(x=>x.root),[root]);
 assert.deepEqual(reverse.items.filter(x=>x.body===newBody).map(x=>x.root),[root]);
}
for(const [root,body] of [['akir','获'],['rikolt','获ᴿ'],['obten','获ᴼ'],['litr','升'],['his','升ᴴ'],['dies','升ᴰ'],['promoci','升ᴾ'],['parvenu','升ᴾⱽ'],['masaĝ','揉ᴹ'],['paŭz','停ᴾ'],['kned','揉'],['tau^z','揉ᵀ'],['halt','停'],['kape','停ᴷ'],['suspend','停ˢ'],['stop','停ˢᵀ'],['inteligent','智ᴵᴳ'],['inund','洪'],['diluv','洪ᴰ'],['hurl','嚎'],['ulul','嚎ᵁ']]){
 assert.deepEqual(all.items.filter(x=>x.sourceRoot===root).map(x=>x.body),[body]);
 assert.deepEqual(reverse.items.filter(x=>x.body===body).map(x=>x.root),[root]);
}
assert.deepEqual(reverse.items.filter(x=>x.body==='软玉ᴺ').map(x=>x.root),['nefrit']);
const botanical=all.items.filter(x=>x.sourceRoot==='sor'&&x.body==='胞ˢ');
assert.equal(botanical.length,1);
assert.equal(botanical[0].priority,1);
assert.equal(botanical[0].type,'sep');
assert.ok(botanical[0].documentation.includes('語義: 胞子嚢群\n適用語: sor/o\n注記: 胞子嚢群。sor=升ˢと別'));
assert.deepEqual(reverse.items.filter(x=>x.body==='胞ˢ').map(x=>[x.root,x.priority]),[['sor',1]]);
console.log('PASS: gajn/sor new and safe old keys, identifier owners and unrelated current/mineral spellings preserved.');
