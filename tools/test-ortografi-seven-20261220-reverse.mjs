import {currentOwner} from './current-readings.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const load = async name => JSON.parse(await fs.readFile(new URL(name, import.meta.url), 'utf8'));
const forward = (await load('../all.json')).items;
const reverse = (await load('../data/reverse.json')).items;
const manifest = await load('../data/ortografi-seven-20261220.json');
const inverse = body => reverse.filter(item => item.body === body).map(item => item.root);
const item = (sourceRoot, body) => ({sourceRoot, prefix: sourceRoot, body});
assert.equal(Object.keys(manifest.changes).length, 7);
for (const [root, {current}] of Object.entries(manifest.changes)) {
  assert.deepEqual(forward.filter(x => x.sourceRoot === root && x.type !== 'sep').map(x => x.body), [current]);
  assert.deepEqual(inverse(current), [root]);
}
for (const [key, root] of Object.entries({...manifest.safe_reverse_aliases, ...manifest.previous_aliases})) {
  assert.deepEqual(inverse(key), [currentOwner(key, root)]);
  const custom = buildReverseItems([item(root, 'custom')]);
  assert.deepEqual(custom.map(row => row.body), ['custom']);
  assert.throws(() => buildReverseItems([item(root, manifest.changes[root].current), item('another', key)]), /conflicts/);
}
for (const [root, body] of Object.entries(manifest.retained)) {
  if (root === 'eu^foni') {
    // A whole-root entry here would read 良ᴱ声ᶠᴼio as eu^foniio.
    assert.equal(body, '良ᴱ声ᶠᴼ');
    assert.deepEqual(inverse(body), []);
    assert.deepEqual(inverse('良ᴱ'), ['eu^']);
    assert.deepEqual(inverse('声ᶠᴼ'), ['fon']);
  } else {
    assert.deepEqual(inverse(body), [root]);
  }
}
for (const body of Object.keys({...manifest.safe_reverse_aliases, ...manifest.previous_aliases})) {
  if (body === '虫ᴵᴷ') {
    assert.deepEqual(forward.filter(x => x.body === body).map(x => x.sourceRoot), ['iksod']);
  } else {
    assert.ok(!forward.some(x => x.body === body));
  }
}
assert.deepEqual(inverse('无ᴬn气o生ᴮᴵ'), ['anaerobi']);
assert.deepEqual(inverse('血管瘤'), ['angiom']);
assert.deepEqual(inverse('脉ᴬᴺ瘤'), ['angiom']);
assert.deepEqual(inverse('粒瘤'), ['granulom']);
assert.deepEqual(inverse('粒ᴳᴺ瘤'), ['granulom']);
assert.deepEqual(inverse('虫ᴵᴷ'), [currentOwner('虫ᴵᴷ', 'ikneu^mon')]);
assert.deepEqual(inverse('蜂ᴵ'), ['ikneu^mon']);
assert.deepEqual(inverse('拼'), ['parget']);
assert.deepEqual(inverse('拼ᴾ'), ['parget']);
assert.deepEqual(inverse('直ᴼ志ᴳ'), ['ortografi']);
