import fs from 'node:fs';

// Only the kanji column comes from the editor dictionary. Keep the selected
// vocabulary, English glosses, original root spellings and row order intact.
const dictionary = new URL('../all.json', import.meta.url);
const page = new URL('../english.html', import.meta.url);
const accents = { c: 'ĉ', g: 'ĝ', h: 'ĥ', j: 'ĵ', s: 'ŝ', u: 'ŭ' };
const normalize = root => root.replace(/([cghjsu])\^/g, (_, ch) => accents[ch]);
const escapeText = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const forms = new Map();
for (const item of JSON.parse(fs.readFileSync(dictionary, 'utf8')).items) {
  if (!item.sourceRoot) continue;
  const key = normalize(item.sourceRoot) + '/' + item.type;
  if (!forms.has(key)) forms.set(key, new Set());
  forms.get(key).add(item.body);
}

const write = process.argv[2] === '--write';
if (process.argv.length !== (write ? 3 : 2)) {
  throw new Error('Usage: node tools/sync-english-core.mjs [--write]');
}
const source = fs.readFileSync(page, 'utf8');
const row = /(<tr><td class=r>([^<]*)<\/td><td class=k>)([^<]*)(<\/td><td class=g>[\s\S]*?<\/td><td class=t>([^<]*)<\/td><\/tr>)/g;
let seen = 0;
let changed = 0;
const result = source.replace(row, (_, start, root, previous, end, type) => {
  const matches = forms.get(normalize(root) + '/' + type);
  if (matches?.size !== 1) throw new Error('Expected one dictionary form for ' + root + ' (' + type + ')');
  const current = escapeText([...matches][0]);
  seen++;
  if (current !== previous) changed++;
  return start + current + end;
});
const listed = source.match(/<tbody id="tb">([\s\S]*?)<\/tbody>/)?.[1].match(/<tr\b/g)?.length;
if (!seen || seen !== listed) throw new Error('Incomplete English table: read ' + seen + ' of ' + listed);
if (changed && !write) throw new Error(changed + ' outdated English entries. Run node tools/sync-english-core.mjs --write');
if (changed) fs.writeFileSync(page, result);
console.log(seen + ' English entries checked, ' + changed + ' updated.');
