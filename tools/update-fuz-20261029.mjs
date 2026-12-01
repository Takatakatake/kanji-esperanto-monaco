// Apply approved fuz assignment only only.
// Usage: node tools/update-fuz-20261029.mjs <sidecar.tsv> [all.json]
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const [,,sidecar,output='./all.json']=process.argv;
if(!sidecar)throw new Error('Provide the reviewed _identifier_sidecar.tsv');
const dir=path.dirname(fileURLToPath(import.meta.url));
const manifest=JSON.parse(await fs.readFile(path.join(dir,'../data/fuz-20261029.json'),'utf8'));
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
if(manifest.revision!=='2026-10-29-fuz')throw new Error('Unexpected revision');
if(sha(await fs.readFile(sidecar))!==manifest.canonical_sidecar_sha256)throw new Error('Unreviewed sidecar');
const generator=path.join(dir,'kanji-assignments-tsv-to-all.mjs');
if(sha(await fs.readFile(generator))!==manifest.generator_sha256)throw new Error('Unreviewed generator');
const targets=new Set([...Object.keys(manifest.changes),...Object.keys(manifest.documentation_only_changes),...Object.keys(manifest.metadata_only_changes)]);
const current=JSON.parse(await fs.readFile(output,'utf8'));
const matchesTarget=item=>[manifest.baseline_target_items[item.sourceRoot],manifest.expected_target_items[item.sourceRoot]].filter(Boolean).some(target=>target.body===item.body);
const unrelated=()=>current.items.filter(item=>!matchesTarget(item));
if(current.items.length!==manifest.baseline_item_count||sha(JSON.stringify(unrelated()))!==manifest.unrelated_items_sha256)throw new Error('Unrelated items differ');
const tmp=await fs.mkdtemp(path.join(os.tmpdir(),'fuz-20261029-'));
const candidatePath=path.join(tmp,'all.json');
try{
 execFileSync(process.execPath,[generator,sidecar,candidatePath],{stdio:'pipe'});
 const candidate=JSON.parse(await fs.readFile(candidatePath,'utf8'));
 for(const root of targets){
  const before=manifest.baseline_target_items[root], after=manifest.expected_target_items[root];
  const olds=current.items.filter(item=>item.sourceRoot===root&&matchesTarget(item)), news=candidate.items.filter(item=>item.sourceRoot===root);
  if(olds.length!==1||news.length!==1||![JSON.stringify(before),JSON.stringify(after)].includes(JSON.stringify(olds[0])))throw new Error('Unexpected target '+root);
  if(root in manifest.changes){
   const [oldBody,newBody]=manifest.changes[root];
   if(before.body!==oldBody||after.body!==newBody||JSON.stringify(news[0])!==JSON.stringify(after))throw new Error('Unreviewed generated assignment '+root);
   for(const field of ['prefix','sourceRoot','type','priority','frequency'])if(before[field]!==after[field])throw new Error('Unexpected '+field);
  }else if(root in manifest.metadata_only_changes){
   if(root!=='fuel'||before.body!=='燃ᶠ'||after.body!=='燃ᶠ'||before.type!=='pejvo'||after.type!=='basic')throw new Error('Unreviewed priority metadata');
   const expected={...before,type:'basic',detail:before.detail.replace('(pejvo,','(basic,'),documentation:before.documentation.replace('\n型: pejvo\n','\n型: basic\n').replace('\nグループ数: 2\n','\nグループ数: 3\n')};
   if(JSON.stringify(after)!==JSON.stringify(expected)||news[0].body!==after.body||news[0].type!==after.type||news[0].detail!==after.detail)throw new Error('Unreviewed fuel metadata');
  }else{
   const [oldCount,newCount]=manifest.documentation_only_changes[root].group_count;
   const expected={...before,documentation:before.documentation.replace(`\nグループ数: ${oldCount}\n`,`\nグループ数: ${newCount}\n`)};
   if(JSON.stringify(after)!==JSON.stringify(expected)||!news[0].documentation.includes(`\nグループ数: ${newCount}\n`))throw new Error('Unreviewed group description '+root);
  }
 }
 current.items=current.items.map(item=>matchesTarget(item)?manifest.expected_target_items[item.sourceRoot]:item);
 const owners=new Map();
 for(const item of current.items){
  const key=item.body.normalize('NFC'),owner=owners.get(key);
  if(owner&&owner!==item.sourceRoot)throw new Error('Ambiguous body '+key);
  owners.set(key,item.sourceRoot);
 }
 if(current.items.length!==manifest.current_item_count||sha(JSON.stringify(unrelated()))!==manifest.unrelated_items_sha256)throw new Error('Unrelated data/order changed');
 await fs.writeFile(output,JSON.stringify(current,null,2),'utf8');
 console.log('Updated fuz assignment; unrelated data/order preserved.');
}finally{await fs.rm(candidatePath,{force:true});await fs.rmdir(tmp);}
