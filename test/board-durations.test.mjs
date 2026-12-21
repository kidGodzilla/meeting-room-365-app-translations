// Madison and Theodore (status-board-2) print durations as whole phrases so each language orders them:
// "1h 18m" is dur_h_m with {h} and {m}; "12m in", "1h left", "in 5m" wrap that in {dur}.
//   node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const dir = new URL('../', import.meta.url);
const read = (file) => JSON.parse(fs.readFileSync(new URL(file, dir), 'utf8'));
const PLACEHOLDERS = { dur_h_m: ['h', 'm'], dur_h: ['h'], dur_m: ['m'], dur_elapsed: ['dur'], dur_left: ['dur'], starts_in: ['dur'] };
const presets = fs.readdirSync(dir).filter((f) => f.endsWith('.i18n.json'));

for (const file of presets) {
  test(`${file} has the board duration phrases`, () => {
    const words = read(file);
    for (const [key, names] of Object.entries(PLACEHOLDERS)) {
      const phrase = words[key];
      assert.equal(typeof phrase, 'string', key);
      for (const name of names) assert.equal(phrase.split(`{${name}}`).length, 2, `${key}: one {${name}}`);
      const rest = names.reduce((s, name) => s.replace(`{${name}}`, ''), phrase);
      assert.equal(rest.match(/[{}]/), null, `${key}: no other placeholder`);
      assert.ok(rest.trim(), `${key}: has words`);
    }
  });
}

test('fr.i18n.json reads "depuis 12 min" and "encore 1 h 18 min"', () => {
  const fr = read('fr.i18n.json');
  assert.equal(fr.dur_elapsed.replace('{dur}', fr.dur_m.replace('{m}', 12)), 'depuis 12 min');
  assert.equal(fr.dur_left.replace('{dur}', fr.dur_h_m.replace('{h}', 1).replace('{m}', 18)), 'encore 1 h 18 min');
});

test('en.i18n.json keeps the boards\' English: "12m in", "1h 18m left", "in 5m"', () => {
  const en = read('en.i18n.json');
  assert.equal(en.dur_elapsed.replace('{dur}', en.dur_m.replace('{m}', 12)), '12m in');
  assert.equal(en.dur_left.replace('{dur}', en.dur_h_m.replace('{h}', 1).replace('{m}', 18)), '1h 18m left');
  assert.equal(en.starts_in.replace('{dur}', en.dur_m.replace('{m}', 5)), 'in 5m');
});

// Boards run left to right; an Arabic phrase holding digits reads backwards unless isolated right to left.
test('ar.i18n.json isolates each duration phrase right to left', () => {
  const ar = read('ar.i18n.json');
  for (const key of Object.keys(PLACEHOLDERS)) assert.match(ar[key], /^\u2067.*\u2069$/u, key);
});

// Madison's progress row holds elapsed and left side by side. Rendered at 1280 and 1920,
// 42 characters fit with a gap; Greek "απομένουν" (46) ran past the card edge.
const ROW_MAX = 42;
for (const file of presets) {
  test(`${file}: worst-case progress row fits Madison's card`, () => {
    const p = read(file);
    const dur = (m) => p.dur_h_m.replace('{h}', 1).replace('{m}', m);
    const row = `${p.dur_elapsed.replace('{dur}', dur(12))}  ${p.dur_left.replace('{dur}', dur(48))}`;
    const chars = [...row.replace(/[\u2067\u2069\u200e]/gu, '')].length;
    assert.ok(chars <= ROW_MAX, `${chars} > ${ROW_MAX}: ${row}`);
  });
}
