import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';
const all=JSON.parse(await fs.readFile(new URL('../all.json',import.meta.url),'utf8'));
const reverse=JSON.parse(await fs.readFile(new URL('../data/reverse.json',import.meta.url),'utf8'));
const item=(body,sourceRoot='flan')=>({body,sourceRoot,prefix:sourceRoot});
assert.deepEqual(buildReverseItems([item('蛋奶')]).map(x=>x.body),['蛋奶']);
assert.deepEqual(buildReverseItems([item('custom')]).map(x=>x.body),['custom']);
assert.deepEqual(new Set(buildReverseItems([item('饼ᶠ')]).map(x=>x.body)),new Set(['饼ᶠ','蛋奶']));
assert.equal(buildReverseItems([item('饼ᶠ'),item('蛋奶'),item('蛋奶酥','sufle')]).length,3);
assert.throws(()=>buildReverseItems([item('饼ᶠ'),item('蛋奶','other')]),/conflicts/);
assert.throws(()=>buildReverseItems([item('饼ᶠ'),item(' 饼ᶠ ',' flan ')]),/Expected one/);
const shared={'饼':'tort','饼ᴮ':'biskvit','饼ᴾ':'pic','饼ⱽ':'vafl','饼ᴼ':'oblat','饼ᴷ':'kresp','饼ᴷᴷ':'kraken','饼ᴷˢ':'keks','圣饼':'hosti','蛋奶酥':'sufle','果':'frukt','饼ᶠ':'flan'};
for(const [body,root] of Object.entries(shared)){
 assert.deepEqual(all.items.filter(x=>x.sourceRoot===root).map(x=>x.body),[body]);
 assert.deepEqual(reverse.items.filter(x=>x.body===body).map(x=>x.root),[root]);
}
assert.deepEqual(reverse.items.filter(x=>x.body==='蛋奶').map(x=>x.root),['flan']);
assert.deepEqual(reverse.items.filter(x=>x.body==='软玉ᴺ').map(x=>x.root),['nefrit']);
console.log('PASS: flan new/safe old keys, longer sufle key, all existing pastry identifiers, fruit prefix and explicit mineral sense.');
