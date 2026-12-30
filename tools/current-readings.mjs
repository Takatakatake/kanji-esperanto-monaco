import {readFileSync} from 'node:fs';
const {changes, reassigned} = JSON.parse(readFileSync(new URL('../data/free114-20261229.json', import.meta.url), 'utf8'));
Object.assign(reassigned, JSON.parse(readFileSync(new URL('../data/arke8-20261229.json', import.meta.url), 'utf8')).reassigned);
const latest = JSON.parse(readFileSync(new URL('../data/fag29-20261229.json', import.meta.url), 'utf8'));
Object.assign(changes, latest.changes);
Object.assign(reassigned, latest.reassigned);
const trees = JSON.parse(readFileSync(new URL('../data/naut30-20261230.json', import.meta.url), 'utf8'));
const changesBeforeTrees = {...changes};
Object.assign(changes, trees.changes);
Object.assign(reassigned, trees.reassigned);
const lip8 = JSON.parse(readFileSync(new URL('../data/lip8-20261230.json', import.meta.url), 'utf8'));
const changesBeforeLip8 = {...changes};
Object.assign(changes, lip8.changes);
const combined = JSON.parse(readFileSync(new URL('../data/om19-20261230.json', import.meta.url), 'utf8'));
const beforeCombiningForms = {...changes};
Object.assign(changes, combined.changes);
// Only translate the previous bundled spelling or owner. Unrelated fixtures stay exact.
export function currentBody(root, old) {
  if (changesBeforeTrees[root]?.old === old) old = changesBeforeTrees[root].current;
  if (changesBeforeLip8[root]?.old === old) old = changesBeforeLip8[root].current;
  if (beforeCombiningForms[root]?.old === old) old = beforeCombiningForms[root].current;
  return changes[root]?.old === old ? changes[root].current : old;
}
export function currentOwner(body, root) {
  return reassigned[body]?.previous === root ? reassigned[body].current : root;
}
export const restoredOwner = body => reassigned[body]?.current;
