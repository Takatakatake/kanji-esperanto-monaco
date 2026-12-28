import {currentBody, currentOwner} from './current-readings.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
const changes = [["serval", "猫ˢ", "兽ˢ"], ["pudu", "鹿ᴾ", "兽ᴾ"], ["ojstr", "蝇ᴼ", "虫ᴼ"]];
for (const [root, current, old] of changes) {
  assert.deepEqual(forward.items.filter(item => item.sourceRoot === root).map(item => item.body), [currentBody(root, current)]);
  for (const key of [current, old]) {
    assert.deepEqual(reverse.items.filter(item => item.body === key).map(item => item.root), [currentOwner(key, root)]);
  }
  const item = (owner, body) => ({prefix: owner, sourceRoot: owner, body});
  const synthetic = buildReverseItems([item(root, "custom")]);
  assert.deepEqual(synthetic.map(row => row.body), ["custom"]);
  assert.throws(() => buildReverseItems([item(root, current), item('another', old)]), /conflicts/);
}
const anode = forward.items.filter(item => item.sourceRoot === 'anod');
assert.deepEqual(anode.map(item => item.body), ['阳ᴬ']);
assert.deepEqual(buildReverseItems([{prefix:'anod',sourceRoot:'anod',body:'alternate'}]).map(item => item.body), ['alternate']);
const neighbours = [['猫', 'kat'], ['鹿', 'cerv'], ['蝇', 'muŝ'], ['蝇ˢ','sirfed'], ['阳ᴬ','anod'], ['阳','sun'], ['阴','katod'], ['蚌ᴬ','anodont'], ['贝ᴬ','anodont']];
for (const [body, root] of neighbours) {
  assert.deepEqual(reverse.items.filter(item => item.body === body).map(item => item.root), [currentOwner(body, root)]);
}
