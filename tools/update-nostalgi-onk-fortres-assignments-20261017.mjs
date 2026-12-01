// Apply the three approved roots and two mirror spellings, preserving every other item and order.
// Usage: node tools/update-nostalgi-onk-fortres-assignments-20261017.mjs <sidecar.tsv> [all.json]
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const [,, sidecar, output='./all.json']=process.argv;
if(!sidecar)throw new Error('Provide the reviewed _identifier_sidecar.tsv');
const toolDir=path.dirname(fileURLToPath(import.meta.url));
const manifest=JSON.parse(await fs.readFile(path.join(toolDir,'../data/nostalgi-onk-fortres-assignments-20261017.json'),'utf8'));
const sha=value=>crypto.createHash('sha256').update(value).digest('hex');
const expected={nostalgi:['怀旧','怀ᴺ'],onk:['肿瘤','瘤ᴼ'],fortres:['堡垒','堡ᶠᴿ'],onkogen:['肿瘤生ᴳ','瘤ᴼ生ᴳ'],onkologi:['肿瘤学ᴸᴳ','瘤ᴼ学ᴸᴳ']};
if(JSON.stringify(manifest.changes)!==JSON.stringify(expected))throw new Error('Unexpected review scope');
if(sha(await fs.readFile(sidecar))!==manifest.canonical_sidecar_sha256)throw new Error('Unreviewed sidecar SHA256');
if(sha(await fs.readFile(path.join(toolDir,'kanji-assignments-tsv-to-all.mjs')))!==manifest.generator_sha256)throw new Error('Unreviewed generator SHA256');
const target=item=>Object.hasOwn(expected,item.sourceRoot);
const current=JSON.parse(await fs.readFile(output,'utf8'));
if(current.items.length!==manifest.current_item_count || sha(JSON.stringify(current.items.filter(item=>!target(item))))!==manifest.unrelated_items_sha256)throw new Error('Unrelated items/count differ from pinned baseline');
const temp=await fs.mkdtemp(path.join(os.tmpdir(),'monaco-nostalgi-onk-fortres-20261017-'));
const candidatePath=path.join(temp,'candidate.json');
try{
  execFileSync(process.execPath,[path.join(toolDir,'kanji-assignments-tsv-to-all.mjs'),sidecar,candidatePath],{stdio:'pipe'});
  const candidate=JSON.parse(await fs.readFile(candidatePath,'utf8'));const replacements=new Map();
  for(const [root,[oldBody,newBody]] of Object.entries(expected)){
    const olds=current.items.filter(item=>item.sourceRoot===root);const news=candidate.items.filter(item=>item.sourceRoot===root);
    if(olds.length!==1 || news.length!==1)throw new Error(`Unexpected ${root} count`);
    const before=olds[0],after=news[0];const oldPinned=manifest.baseline_target_items[root],newPinned=manifest.expected_target_items[root];
    if(![JSON.stringify(oldPinned),JSON.stringify(newPinned)].includes(JSON.stringify(before)))throw new Error(`Unreviewed current target ${root}`);
    if(JSON.stringify(after)!==JSON.stringify(newPinned))throw new Error(`Unreviewed generated target ${root}`);
    if(oldPinned.body!==oldBody || after.body!==newBody || oldPinned.base!==true || after.base!==['onkogen','onkologi'].includes(root))throw new Error(`Unexpected identified display/base ${root}`);
    for(const field of ['prefix','sourceRoot','type','priority','frequency'])if(oldPinned[field]!==after[field])throw new Error(`Unexpected ${field} change for ${root}`);
    replacements.set(root,after);
  }
  current.items=current.items.map(item=>replacements.get(item.sourceRoot)||item);
  const owners=new Map();
  for(const item of current.items){const key=item.body.normalize('NFC'),owner=owners.get(key);if(owner && owner!==item.sourceRoot)throw new Error(`Ambiguous body ${key}`);owners.set(key,item.sourceRoot);}
  if(sha(JSON.stringify(current.items.filter(item=>!target(item))))!==manifest.unrelated_items_sha256)throw new Error('Unrelated items/order changed');
  await fs.writeFile(output,JSON.stringify(current,null,2),'utf8');
  console.log('Updated nostalgi/onk/fortres and faithful mirror displays; unrelated items and order preserved.');
}finally{await fs.rm(candidatePath,{force:true});await fs.rmdir(temp);}
