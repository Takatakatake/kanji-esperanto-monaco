// Apply the pinned approved tril/sfinks/alcion reviewed assignments; preserve all unrelated fields and order.
// Usage: node tools/update-tril-sfinks-alcion-20261021.mjs <sidecar.tsv> [all.json]
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const [,,sidecar,output='./all.json']=process.argv;
if(!sidecar)throw new Error('Provide the reviewed _identifier_sidecar.tsv');
const dir=path.dirname(fileURLToPath(import.meta.url));
const manifest=JSON.parse(await fs.readFile(path.join(dir,'../data/tril-sfinks-alcion-20261021.json'),'utf8'));
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const scope=manifest.changes;
if(manifest.revision!=='2026-10-21-tril-sfinks-alcion')throw new Error('Unexpected review revision');
if(sha(await fs.readFile(sidecar))!==manifest.canonical_sidecar_sha256)throw new Error('Unreviewed sidecar SHA256');
const generator=path.join(dir,'kanji-assignments-tsv-to-all.mjs');
if(sha(await fs.readFile(generator))!==manifest.generator_sha256)throw new Error('Unreviewed generator SHA256');
const target=item=>Object.hasOwn(scope,item.sourceRoot);
const current=JSON.parse(await fs.readFile(output,'utf8'));
if(![manifest.baseline_item_count,manifest.current_item_count].includes(current.items.length)||sha(JSON.stringify(current.items.filter(item=>!target(item))))!==manifest.unrelated_items_sha256)throw new Error('Unrelated items/count differ from pinned baseline');
const tmp=await fs.mkdtemp(path.join(os.tmpdir(),'tril-sfinks-alcion-20261021-'));
const candidatePath=path.join(tmp,'all.json');
try {
 execFileSync(process.execPath,[generator,sidecar,candidatePath],{stdio:'pipe'});
 const candidate=JSON.parse(await fs.readFile(candidatePath,'utf8'));
 const replacements=new Map(), additions=[];
 for(const [root,[oldBody,newBody]] of Object.entries(scope)){
  const olds=current.items.filter(item=>item.sourceRoot===root),news=candidate.items.filter(item=>item.sourceRoot===root);
  const before=manifest.baseline_target_items[root],after=manifest.expected_target_items[root];
  if(news.length!==1||JSON.stringify(news[0])!==JSON.stringify(after)||after.body!==newBody)throw new Error('Unreviewed generated target '+root);
  if(before===null){
   if(oldBody!==null||olds.length>1||olds.length===1&&JSON.stringify(olds[0])!==JSON.stringify(after))throw new Error('Unreviewed new root '+root);
   if(!olds.length)additions.push(after);
  }else{
   if(before.body!==oldBody||olds.length!==1||![JSON.stringify(before),JSON.stringify(after)].includes(JSON.stringify(olds[0])))throw new Error('Unreviewed current target '+root);
   for(const field of ['prefix','sourceRoot','type','priority','frequency'])if(before[field]!==after[field])throw new Error('Unexpected '+field+' change '+root);
  }
  replacements.set(root,after);
 }
 current.items=current.items.map(item=>replacements.get(item.sourceRoot)||item).concat(additions);
 if(current.items.length!==manifest.current_item_count)throw new Error('Wrong final count');
 const owners=new Map();
 for(const item of current.items){
  const key=item.body.normalize('NFC'),owner=owners.get(key);
  if(owner&&owner!==item.sourceRoot)throw new Error('Ambiguous body '+key);
  owners.set(key,item.sourceRoot);
 }
 if(sha(JSON.stringify(current.items.filter(item=>!target(item))))!==manifest.unrelated_items_sha256)throw new Error('Unrelated items/order changed');
 await fs.writeFile(output,JSON.stringify(current,null,2),'utf8');
 console.log('Updated approved tril/sfinks/alcion reviewed assignments; unrelated items and order preserved.');
}finally{await fs.rm(candidatePath,{force:true});await fs.rmdir(tmp);}
