import {currentBody, currentOwner} from './current-readings.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {buildReverseItems} from './generate-reverse-index.mjs';

const forward = JSON.parse(await fs.readFile(new URL('../all.json', import.meta.url), 'utf8'));
const reverse = JSON.parse(await fs.readFile(new URL('../data/reverse.json', import.meta.url), 'utf8'));
const changes = [["fenik", "棕ᶠ", "木ᶠᴺ"], ["metroksil", "棕ᴹ", "木ᴹᴱ"], ["lori", "鹦ᴸ", "鸟ᴸᴿ"], ["merg^", "鸭ᴹ", "鸟ᴹᴿ"], ["ljam", "驼ᴸ", "兽ᴸᴶ"], ["venad", "鹿ⱽ", "兽ⱽᴺ"], ["gvanak", "驼ᴳ", "兽ᴳⱽ"], ["kladik", "支ᴷ学ᴵ", "支学"], ["akumulator", "累具ᴬ", "蓄电"], ["geotermik", "地ᴳ热ᵀ学ᴵ", "地热学"], ["sinonimik", "共ˢ名ᴼ学ᴵ", "共名学"], ["epigrafik", "表ᴱ记ᴳ学ᴵ", "表记学"]];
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
const neighbours = [["来", "ven"], ["行", "ad"], ["鸭", "anas"], ["地ᴳ", "geo"], ["沉", "merg"], ["跛", "lam"], ["驼", "kamel"], ["驼ᴬ", "alpak"], ["小羊驼", "vikun"], ["鹿", "cerv"], ["鹦", "papag"], ["棕", "palm"], ["凤", "feniks"], ["累", "akumul"], ["具ᴬ", "ator"], ["具", "il"], ["号具ᴬ", "numerator"], ["音ᶠᴼ学ᴵ", "fonetik"], ["地ᴳ热ᵀ", "geoterm"], ["热ᵀ", "term"], ["表ᴱ记ᴳ", "epigraf"], ["共ˢ名ᴼ", "sinonim"], ["支ᴷ", "klad"], ["学ᴵ", "ik"], ["鹿ᴾ", "pudu"], ["鹿ᴹ", "mazam"], ["鹿ᴳ", "gvemul"], ["鹿ᴮᴸ", "blastocer"], ["鹦ᴹ", "melopsitak"], ["棕ᴷ", "kamerops"], ["油棕", "ele"], ["热ᵀ规使具", "termoreguligil"], ["西红花", "safran"], ["热ᵀ计ᴹ", "termometr"]];
for (const [body, root] of neighbours) {
  assert.deepEqual(reverse.items.filter(item => item.body === body).map(item => item.root), [currentOwner(body, root)]);
}
