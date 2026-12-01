import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
for (const [root, body, historical] of [['halofit', '盐ᴴ植ᶠ', '草ᴴᶠ'], ['deodar', '雪松ᴰ', '木ᴰᴰ']]) {
  assert.deepEqual(forward.items.filter(item => item.sourceRoot === root).map(item => item.body), [body]);
  for (const key of [body, historical]) {
    assert.deepEqual(reverse.items.filter(item => item.body === key).map(item => item.root), [root]);
  }
  const item = (owner, key) => ({prefix: owner, sourceRoot: owner, body: key});
  assert.deepEqual(buildReverseItems([item(root, historical)]).map(row => row.body), [historical]);
  assert.throws(() => buildReverseItems([item(root, body), item('another', historical)]), /conflicts/);
}
for (const [key, owner] of [['雪松','cedr'], ['盐ᴴ','halo'], ['植ᶠ','fit'], ['公爵','duk'], ['柴','alumet'], ['自ᴬ主义','au^tism']]) {
  assert.deepEqual(reverse.items.filter(item => item.body === key).map(item => item.root), [owner]);
}
