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
const grass = JSON.parse(readFileSync(new URL('../data/om8-20261230.json', import.meta.url), 'utf8'));
const beforeGrass = {...changes};
const previousOwnership = {...reassigned};
Object.assign(changes, grass.changes);
Object.assign(reassigned, grass.reassigned);
const soapberry = JSON.parse(readFileSync(new URL('../data/sap4-20261230.json', import.meta.url), 'utf8'));
const beforeSoapberry = {...changes};
Object.assign(changes, soapberry.changes);
Object.assign(reassigned, soapberry.reassigned);
const permeability = JSON.parse(readFileSync(new URL('../data/mem6-20261230.json', import.meta.url), 'utf8'));
const beforePermeability = {...changes};
Object.assign(changes, permeability.changes);
Object.assign(reassigned, permeability.reassigned);
const redstart = JSON.parse(readFileSync(new URL('../data/fen1-20261230.json', import.meta.url), 'utf8'));
const beforeRedstart = {...changes};
Object.assign(changes, redstart.changes);
Object.assign(reassigned, redstart.reassigned);
const belief = JSON.parse(readFileSync(new URL('../data/mei2-20261230.json', import.meta.url), 'utf8'));
const beforeBelief = {...changes};
Object.assign(changes, belief.changes);
Object.assign(reassigned, belief.reassigned);
const plantSketch = JSON.parse(readFileSync(new URL('../data/tet6-20261230.json', import.meta.url), 'utf8'));
const beforePlantSketch = {...changes};
Object.assign(changes, plantSketch.changes);
Object.assign(reassigned, plantSketch.reassigned);
// Only translate the previous bundled spelling or owner. Unrelated fixtures stay exact.
export function currentBody(root, old) {
  if (changesBeforeTrees[root]?.old === old) old = changesBeforeTrees[root].current;
  if (changesBeforeLip8[root]?.old === old) old = changesBeforeLip8[root].current;
  if (beforeCombiningForms[root]?.old === old) old = beforeCombiningForms[root].current;
  if (beforeGrass[root]?.old === old) old = beforeGrass[root].current;
  if (beforeSoapberry[root]?.old === old) old = beforeSoapberry[root].current;
  if (beforePermeability[root]?.old === old) old = beforePermeability[root].current;
  if (beforeRedstart[root]?.old === old) old = beforeRedstart[root].current;
  if (beforeBelief[root]?.old === old) old = beforeBelief[root].current;
  if (beforePlantSketch[root]?.old === old) old = beforePlantSketch[root].current;
  return changes[root]?.old === old ? changes[root].current : old;
}
export function currentOwner(body, root) {
  if (previousOwnership[body]?.previous === root) root = previousOwnership[body].current;
  return reassigned[body]?.previous === root ? reassigned[body].current : root;
}
export const restoredOwner = body => reassigned[body]?.current;
