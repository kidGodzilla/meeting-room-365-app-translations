// Writes test/theme-phrases.json: the English phrases the 8 SDK room themes draw, from a meeting-room-365-app checkout.
// A preset's theme_words translates them by their English (the app's SDK, t9710).
//   node scripts/theme-phrases.mjs ../meeting-room-365-app
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const THEMES = ['atrium', 'signal', 'cumulus', 'meridian', 'reykjavik', 'magnolia', 'franklin', 'minamo'];
const app = process.argv[2];
if (!app) throw new Error('usage: node scripts/theme-phrases.mjs <meeting-room-365-app checkout>');

const phrases = new Set();
for (const theme of THEMES) {
  const source = fs.readFileSync(path.join(app, 'public', theme, 'i18n.jsx'), 'utf8');
  // The bank, plus any lines added to it later (Cumulus's voice lines: Object.assign(CUMULUS_EN, {...})).
  const banks = [...source.matchAll(/(?:const \w+_EN = |Object\.assign\(\w+_EN, )(\{[\s\S]*?\n\})/g)];
  if (!banks.length) throw new Error(`${theme}: no English word bank`);
  for (const bank of banks) {
    for (const english of Object.values(vm.runInNewContext(`(${bank[1]})`, {}))) {
      if (typeof english === 'string' && /\p{L}/u.test(english)) phrases.add(english);
    }
  }
}
const list = [...phrases].sort((a, b) => a.localeCompare(b, 'en'));
fs.writeFileSync(new URL('../test/theme-phrases.json', import.meta.url), JSON.stringify(list, null, 1) + '\n');
console.log(list.length, 'phrases');
