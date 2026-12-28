import {currentBody, currentOwner} from './current-readings.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const antiSeries = JSON.parse(await fs.readFile(new URL('../data/anti-series-20261219.json', import.meta.url), 'utf8')).changes;
const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
const changes = [
  [
    "kriptomeri",
    "杉ᴷ",
    "木ᴷᴿᴵ"
  ],
  [
    "kubeb",
    "椒ᴷ",
    "木ᴷᴱ"
  ],
  [
    "bagatel",
    "小事",
    "琐"
  ],
  [
    "ciklon",
    "气旋",
    "旋ᶜ"
  ],
  [
    "kairin",
    "鸭ᴷᴬ",
    "鸟ᴷᴺ"
  ],
  [
    "haliaet",
    "海雕",
    "鸟ᴴᴸ"
  ],
  [
    "anticiklon",
    "反ᴬ气旋",
    "抗ᴬ旋ᶜ"
  ]
];
for (const [root, current, old] of changes) {
  assert.deepEqual(forward.items.filter(item => item.sourceRoot === root).map(item => item.body), [currentBody(root, antiSeries[root]?.current ?? current)]);
  for (const key of [current, old]) {
    assert.deepEqual(reverse.items.filter(item => item.body === key).map(item => item.root), [currentOwner(key, root)]);
  }
  const item = (owner, body) => ({prefix: owner, sourceRoot: owner, body});
  assert.deepEqual(buildReverseItems([item(root, old)]).map(row => row.body), [old]);
  assert.throws(() => buildReverseItems([item(root, current), item('another', old)]), /conflicts/);
}
const neighbours = [
  [
    "鸭",
    "anas"
  ],
  [
    "鸭ᴷ",
    "klangul"
  ],
  [
    "鸭ᴷᴿ",
    "kerkedul"
  ],
  [
    "子ᴬ",
    "atom"
  ],
  [
    "茸",
    "agarik"
  ],
  [
    "茸ᴹᴺ",
    "micen"
  ]
];
for (const [body, root] of neighbours) {
  assert.deepEqual(reverse.items.filter(item => item.body === body).map(item => item.root), [currentOwner(body, root)]);
}
