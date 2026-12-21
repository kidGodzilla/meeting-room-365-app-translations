// Madison and Theodore (status-board-2) also print Daytime / Evening and the pager "Rooms 1–3 of 6".
// The pager is one phrase so each language orders it: the board fills {range} and {total}.
//   node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const dir = new URL('../', import.meta.url);
const read = (file) => JSON.parse(fs.readFileSync(new URL(file, dir), 'utf8'));

for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.i18n.json'))) {
  test(`${file} has Daytime, Evening and the room pager`, () => {
    const words = read(file);
    assert.deepEqual(['daytime', 'evening'].filter((k) => typeof words[k] !== 'string' || !words[k].trim() || /[{}]/.test(words[k])), []);
    const pager = words.rooms_range_of;
    assert.equal(typeof pager, 'string');
    assert.equal(pager.split('{range}').length, 2, 'one {range}');
    assert.equal(pager.split('{total}').length, 2, 'one {total}');
    assert.equal(pager.replace(/\{(range|total)\}/g, '').match(/[{}]/), null, 'no other placeholder');
  });
}

// A range like "1–3" reverses inside Arabic text unless isolated left to right.
test('ar.i18n.json keeps the pager range in order', () => {
  assert.match(read('ar.i18n.json').rooms_range_of, /\u2066\{range\}\u2069/);
});
