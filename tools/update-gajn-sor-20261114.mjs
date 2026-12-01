// Apply approved gajn/sor assignments only.
// Usage: node tools/update-gajn-sor-20261114.mjs <sidecar.tsv> [all.json]
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const [,,sidecar,output='./all.json']=process.argv;
if(!sidecar)throw new Error('Provide the reviewed _identifier_sidecar.tsv');
const dir=path.dirname(fileURLToPath(import.meta.url));
const manifest=JSON.parse(await fs.readFile(path.join(dir,'../data/gajn-sor-20261114.json'),'utf8'));
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
if(manifest.revision!=='gajn-sor-20261114')throw new Error('Unexpected revision');
if(sha(await fs.readFile(path.join(dir,'../data/homonym-alt.tsv')))!==manifest.monaco_homonym_source_sha256)throw new Error('Unreviewed homonym source');
if(sha(await fs.readFile(sidecar))!==manifest.canonical_sidecar_sha256)throw new Error('Unreviewed sidecar');
const generator=path.join(dir,'kanji-assignments-tsv-to-all.mjs');
if(sha(await fs.readFile(generator))!==manifest.generator_sha256)throw new Error('Unreviewed generator');
const targets=new Set([...Object.keys(manifest.changes),...Object.keys(manifest.documentation_only_changes),...Object.keys(manifest.metadata_only_changes)]);
const current=JSON.parse(await fs.readFile(output,'utf8'));
const assignmentMatch=item=>[manifest.baseline_target_items[item.sourceRoot],manifest.expected_target_items[item.sourceRoot]].filter(Boolean).some(target=>target.body===item.body);
const noteMatch=item=>manifest.reference_note_only_changes.some(entry=>entry.baseline_item.sourceRoot===item.sourceRoot&&entry.baseline_item.body===item.body);
const matchesTarget=item=>assignmentMatch(item)||noteMatch(item);
const unrelated=()=>current.items.filter(item=>!matchesTarget(item));
if(current.items.length!==manifest.baseline_item_count||sha(JSON.stringify(unrelated()))!==manifest.unrelated_items_sha256)throw new Error('Unrelated items differ');
const tmp=await fs.mkdtemp(path.join(os.tmpdir(),'gajn-sor-20261114-'));
const candidatePath=path.join(tmp,'all.json');
try{
 execFileSync(process.execPath,[generator,sidecar,candidatePath],{stdio:'pipe'});
 const candidate=JSON.parse(await fs.readFile(candidatePath,'utf8'));
 for(const root of targets){
  const before=manifest.baseline_target_items[root], after=manifest.expected_target_items[root];
  const olds=current.items.filter(item=>item.sourceRoot===root&&assignmentMatch(item)), news=candidate.items.filter(item=>item.sourceRoot===root);
  if(olds.length!==1||news.length!==1||![JSON.stringify(before),JSON.stringify(after)].includes(JSON.stringify(olds[0])))throw new Error('Unexpected target '+root);
  if(root in manifest.changes){
   const [oldBody,newBody]=manifest.changes[root];
   if(before.body!==oldBody||after.body!==newBody||JSON.stringify(news[0])!==JSON.stringify(after))throw new Error('Unreviewed generated assignment '+root);
   for(const field of ['prefix','sourceRoot','type','priority','frequency'])if(before[field]!==after[field])throw new Error('Unexpected '+field);
  }else{
   const [oldCount,newCount]=manifest.documentation_only_changes[root].group_count;
   const expected={...before,documentation:before.documentation.replace(`\nグループ数: ${oldCount}\n`,`\nグループ数: ${newCount}\n`)};
   if(JSON.stringify(after)!==JSON.stringify(expected)||!news[0].documentation.includes(`\nグループ数: ${newCount}\n`))throw new Error('Unreviewed group description '+root);
  }
 }

 for(const entry of manifest.reference_note_only_changes){
  const before=entry.baseline_item,after=entry.expected_item;
  const expected={...before,documentation:before.documentation.replace(entry.old_note,entry.new_note)};
  const matches=current.items.filter(item=>item.sourceRoot===before.sourceRoot&&item.body===before.body);
  if(matches.length!==1||JSON.stringify(expected)!==JSON.stringify(after)||![JSON.stringify(before),JSON.stringify(after)].includes(JSON.stringify(matches[0])))throw new Error('Unreviewed reference note');
  for(const [name,hash] of Object.entries(manifest.reference_source_sha256))if(sha(await fs.readFile(path.join(path.dirname(sidecar),name)))!==hash)throw new Error('Unreviewed reference source '+name);
 }
 current.items=current.items.map(item=>{
  const note=manifest.reference_note_only_changes.find(entry=>entry.baseline_item.sourceRoot===item.sourceRoot&&entry.baseline_item.body===item.body);
  return note?note.expected_item:assignmentMatch(item)?manifest.expected_target_items[item.sourceRoot]:item;
 });
 const owners=new Map();
 for(const item of current.items){
  const key=item.body.normalize('NFC'),owner=owners.get(key);
  if(owner&&owner!==item.sourceRoot)throw new Error('Ambiguous body '+key);
  owners.set(key,item.sourceRoot);
 }
 if(current.items.length!==manifest.current_item_count||sha(JSON.stringify(unrelated()))!==manifest.unrelated_items_sha256)throw new Error('Unrelated data/order changed');
 await fs.writeFile(output,JSON.stringify(current,null,2)+'\n','utf8');
 console.log('Updated gajn/sor assignments; unrelated data/order preserved.');
}finally{await fs.rm(candidatePath,{force:true});await fs.rmdir(tmp);}
