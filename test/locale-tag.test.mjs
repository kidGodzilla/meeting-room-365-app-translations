// Each preset names its language, so a board can format dates in it instead of the browser's language.
// File names are not always language tags (jp, kr, ee, mys, ps), so the expected tag is listed here.
//   node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const dir = new URL('../', import.meta.url);
const LOCALE = {
  ar: 'ar', at: 'de-AT', bn: 'bn', da: 'da', de: 'de', ee: 'et', el: 'el', en: 'en', es: 'es',
  fr: 'fr', hu: 'hu', id: 'id', it: 'it', ja: 'ja', jp: 'ja', kr: 'ko', mys: 'ms', nl: 'nl',
  pl: 'pl', ps: 'pl', pt: 'pt', ru: 'ru', tr: 'tr', zh: 'zh-TW', zh2: 'zh-CN',
};

for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.i18n.json'))) {
  const name = file.replace('.i18n.json', '');
  test(`${file} carries locale ${LOCALE[name]}`, () => {
    assert.ok(LOCALE[name], `add ${name} to LOCALE in this test`);
    const { locale } = JSON.parse(fs.readFileSync(new URL(file, dir), 'utf8'));
    assert.equal(locale, LOCALE[name]);
    assert.deepEqual(Intl.getCanonicalLocales(locale), [locale]);
  });
}
