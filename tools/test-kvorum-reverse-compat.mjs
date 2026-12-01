import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';
const all=JSON.parse(await fs.readFile(new URL('../all.json',import.meta.url),'utf8'));
const reverse=JSON.parse(await fs.readFile(new URL('../data/reverse.json',import.meta.url),'utf8'));
for(const [root,newBody,oldBody] of [['kvorum','够数','足数']]){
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
for(const [root,body] of [['sufiĉ','够'],['pied','足'],['nombr','数'],['ŝaŭm','泡'],['ampol','泡ᴬ'],['bobel','泡ᴮ'],['blaz','泡ᴮᴸ'],['grenat','榴石'],['granat','榴'],['punik','榴ᴾ'],['ŝton','石'],['rekrut','新兵'],['nov','新'],['soldat','兵'],['ego','我ᴱ'],['egoist','我ᴱ家'],['mi','我'],['atm','我ᴬ'],['ni','我们'],['si','己'],['propr','己ᴾ'],['propriet','己ᴾᵀ'],['ist','家'],['klorofil','叶绿']]){
 assert.deepEqual(all.items.filter(x=>x.sourceRoot===root&&x.body===body).map(x=>x.body),[body]);
 assert.deepEqual(reverse.items.filter(x=>x.body===body).map(x=>x.root),[root]);
}
assert.deepEqual(reverse.items.filter(x=>x.body==='软玉ᴺ').map(x=>x.root),['nefrit']);
console.log('PASS: kvorum current and old keys; existing components, ego and all shared owners preserved.');
