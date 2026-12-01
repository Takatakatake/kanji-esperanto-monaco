import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { buildReverseItems } from './generate-reverse-index.mjs';
const pairs = [['mitoz','丝分','等分'],['kariokinez','丝分ᴷ','等分ᴷ'],['ambl','对侧步','踱']];
const all=JSON.parse(await fs.readFile(new URL('../all.json',import.meta.url),'utf8'));
const reverse=JSON.parse(await fs.readFile(new URL('../data/reverse.json',import.meta.url),'utf8'));
for (const [root,body,oldBody] of pairs) {
  const item = (b=body,r=root,p=r) => ({body:b,sourceRoot:r,prefix:p});
  assert.deepEqual(buildReverseItems([item(oldBody)]).map(x=>x.body),[oldBody]);
  assert.deepEqual(buildReverseItems([item('custom')]).map(x=>x.body),['custom']);
  assert.deepEqual(buildReverseItems([item()]).map(x=>x.body).sort(),[body,oldBody].sort());
  for (const b of [oldBody,` ${oldBody} `]) assert.throws(()=>buildReverseItems([item(),item(b,'other')]),/conflicts/);
  assert.throws(()=>buildReverseItems([item(),item(` ${body} `,` ${root} `)]),/Expected one/);
  assert.deepEqual(buildReverseItems([item(body,root,''),item(oldBody,'other')]).map(x=>[x.body,x.root]),[[oldBody,'other']]);
  assert.deepEqual(buildReverseItems([item(),item(body,root,' ')]).map(x=>x.body).sort(),[body,oldBody].sort());
  assert.deepEqual(buildReverseItems([item(),item(oldBody,'other','')]).map(x=>x.body).sort(),[body,oldBody].sort());
  assert.deepEqual(buildReverseItems([item(` ${body} `,` ${root} `),item(` ${oldBody} `,` ${root} `)]).map(x=>[x.body,x.root]).sort(),[[body,root],[oldBody,root]].sort());
  assert.deepEqual(all.items.filter(x=>x.sourceRoot===root).map(x=>x.body),[body]);
  assert.deepEqual(reverse.items.filter(x=>x.root===root).map(x=>x.body).sort(),[body,oldBody].sort());
}
console.log('PASS: three current assignments, former reverse aliases, normalized conflicts and invalid-row skip.');
