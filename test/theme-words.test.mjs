// A preset's theme_words translates the SDK room themes' phrases by their English (meeting-room-365-app's SDK, t9710).
// test/theme-phrases.json lists them; `node scripts/theme-phrases.mjs <app checkout>` rewrites it when a theme's words change.
// The SDK keeps a theme's English for a word that is missing, blank or lost a {variable}, so each of those is a gap.
//   node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const dir = new URL('../', import.meta.url);
const read = (file) => JSON.parse(fs.readFileSync(new URL(file, dir), 'utf8'));
const PHRASES = read('test/theme-phrases.json');
// More join as their tables are written (t9712).
const DONE = ['de.i18n.json', 'fr.i18n.json', 'es.i18n.json', 'it.i18n.json', 'pt.i18n.json', 'nl.i18n.json', 'da.i18n.json', 'at.i18n.json', 'pl.i18n.json', 'ps.i18n.json', 'ru.i18n.json', 'hu.i18n.json', 'tr.i18n.json', 'el.i18n.json', 'ee.i18n.json', 'id.i18n.json', 'mys.i18n.json', 'ar.i18n.json', 'bn.i18n.json', 'ja.i18n.json', 'jp.i18n.json', 'kr.i18n.json', 'zh.i18n.json', 'zh2.i18n.json'];
const vars = (s) => (s.match(/\{\w+\}/g) || []).sort();
// {plural} is the English 's': a language without it may leave it out, as the SDK allows since t10026.
const needed = (english, word) => vars(english).filter((v) => v !== '{plural}' || word.includes(v)).join();

for (const file of DONE) {
  test(`${file} translates every theme phrase`, () => {
    const table = read(file).theme_words;
    assert.equal(typeof table, 'object', 'no theme_words');
    assert.deepEqual(PHRASES.filter((p) => typeof table[p] !== 'string' || !table[p].trim()), [], 'missing');
    assert.deepEqual(PHRASES.filter((p) => table[p] && needed(p, table[p]) !== vars(table[p]).join()), [], 'a {variable} lost or added');
    assert.deepEqual(Object.keys(table).filter((p) => !PHRASES.includes(p)), [], 'not a theme phrase any more');
  });

  // The booking form on the live app stopped at the first word that wasn't text until t9717.
  test(`${file} keeps theme_words last`, () => {
    assert.equal(Object.keys(read(file)).at(-1), 'theme_words');
  });
}

// Only these add an 's' (or 'e' + 's') for more than one issue; the rest showed a stray Latin 's' (t10026).
test('the report toast keeps {plural} only where the language plurals with s', () => {
  const toast = '{n} issue{plural} sent to facilities.';
  const withS = ['de.i18n.json', 'at.i18n.json', 'da.i18n.json', 'nl.i18n.json', 'es.i18n.json', 'fr.i18n.json', 'pt.i18n.json'];
  assert.deepEqual(DONE.filter((file) => read(file).theme_words[toast].includes('{plural}') !== withS.includes(file)), []);
});
