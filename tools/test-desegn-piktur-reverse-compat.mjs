import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';
const all=JSON.parse(await fs.readFile(new URL('../all.json',import.meta.url),'utf8'));
const reverse=JSON.parse(await fs.readFile(new URL('../data/reverse.json',import.meta.url),'utf8'));
const item=(body,sourceRoot='piktur')=>({body,sourceRoot,prefix:sourceRoot});
assert.deepEqual(buildReverseItems([item('描ᴾᴷ')]).map(x=>x.body),['描ᴾᴷ']);
assert.deepEqual(buildReverseItems([item('custom')]).map(x=>x.body),['custom']);
assert.deepEqual(buildReverseItems([item('绘')]).map(x=>x.body).sort(),['绘','描ᴾᴷ'].sort());
assert.equal(buildReverseItems([item('绘'),item('描ᴾᴷ')]).length,2);
assert.throws(()=>buildReverseItems([item('绘'),item('描ᴾᴷ','other')]),/conflicts/);
assert.throws(()=>buildReverseItems([item('绘'),item(' 绘 ',' piktur ')]),/Expected one/);
assert.equal(buildReverseItems([item('绘','desegn')])[0].root,'desegn');
for(const [root,body] of [['pentr','描'],['desegn','描ᴰ'],['piktur','绘'],['ukij','浮世绘'],['kvorum','够数'],['sufiĉ','够'],['pied','足'],['nombr','数'],['ŝaŭm','泡'],['ampol','泡ᴬ'],['bobel','泡ᴮ'],['blaz','泡ᴮᴸ'],['ego','我ᴱ'],['egoist','我ᴱ家']]){
 assert.deepEqual(all.items.filter(x=>x.sourceRoot===root&&x.body===body).map(x=>x.body),[body]);
 assert.deepEqual(reverse.items.filter(x=>x.body===body).map(x=>x.root),[root]);
}
assert.deepEqual(reverse.items.filter(x=>x.body==='描ᴾᴷ').map(x=>x.root),['piktur']);
assert.deepEqual(reverse.items.filter(x=>x.body==='足数').map(x=>x.root),['kvorum']);
assert.deepEqual(reverse.items.filter(x=>x.body==='软玉ᴺ').map(x=>x.root),['nefrit']);
console.log('PASS: drawing/art assignments, accepted 绘 owner transfer, old piktur alias, custom and unrelated owners.');
