import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const load = async name => JSON.parse(await fs.readFile(new URL(name, import.meta.url), 'utf8'));
const forward = (await load('../all.json')).items;
const reverse = (await load('../data/reverse.json')).items;
const manifest = await load('../data/om19-20261230.json');
const inverse = body => reverse.filter(item => item.body === body).map(item => item.root);
const item = (sourceRoot, body) => ({sourceRoot, prefix: sourceRoot, body});
assert.deepEqual(manifest.restored, []);
assert.equal(Object.keys(manifest.changes).length, 19);
for (const [root, {current}] of Object.entries(manifest.changes)) {
  assert.deepEqual(forward.filter(x => x.sourceRoot === root && x.type !== 'sep').map(x => x.body), [current]);
  assert.deepEqual(inverse(current), [root]);
}
for (const [key, root] of Object.entries({...manifest.safe_reverse_aliases, ...manifest.previous_aliases})) {
  assert.deepEqual(inverse(key), [root]);

  const custom = buildReverseItems([item(root, 'custom')]);
  assert.deepEqual(custom.map(row => row.body), ['custom']);
  assert.throws(() => buildReverseItems([item(root, manifest.changes[root].current), item('another', key)]), /conflicts/);
}






assert.equal(Object.keys(manifest.safe_reverse_aliases).length, 19);
assert.deepEqual(manifest.previous_aliases, {"血管瘤": "angiom", "粒瘤": "granulom", "脂瘤": "lipom"});
assert.deepEqual(manifest.reassigned, {});
assert.deepEqual(manifest.linked_reverse_forms, {"嘴ᴿ": "rink", "唾ˢᴵ": "sial", "柑ᶜᴵ": "citr", "瘤ᴼᴹ": "om", "鸟ᴼo嘴": "ornitorink", "唾o生ᴳ": "sialogen", "嘴o头ᶜ": "rinkocefal", "唾ore": "sialore", "柑al": "citral", "papil瘤": "papilom"});
for (const [body, root] of Object.entries(manifest.linked_reverse_forms)) {
  assert.deepEqual(inverse(body), [root]);
  assert.equal(forward.some(x => x.body === body), false);
}
for (const [body, root] of Object.entries({"嘴": "bek", "唾": "saliv", "柑": "citrus", "瘤": "veruk", "瘤ᴼ": "onk", "瘤ᵀ": "tumor", "硅铝": "sial", "琴ᶜ": "citr", "议会": "parlament", "员": "an", "省ᴾ": "provinc", "省ᴾᴸ": "provincial", "内": "en", "内ᴱᴰ": "endo", "渗": "osmoz"})) {
  assert.deepEqual(inverse(body), [root]);
}
