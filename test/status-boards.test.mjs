// Every language must have the words the Madison and Theodore status boards print (status-board-2 and the Apple TV app).
// The boards join these words to a time or a number ("Free until" + " 14:00"), so a {placeholder} would show as is.
//   node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const dir = new URL('../', import.meta.url);
const read = (file) => JSON.parse(fs.readFileSync(new URL(file, dir), 'utf8'));
const WORDS = `all_day available available_now closed col_next col_now col_room col_status done done_for_day
  first_at first_meeting_at for free_all_day free_for free_rest_of_day free_until in in_session later_today left
  live_updated meeting_rooms next no_more no_more_scheduled no_more_today nothing_else now opens opens_soon
  rest_of_day room rooms seats_n starts tomorrow until up_next upcoming walk_in`.split(/\s+/);

for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.i18n.json'))) {
  test(`${file} has every status board word`, () => {
    const words = read(file);
    assert.deepEqual(WORDS.filter((k) => typeof words[k] !== 'string' || !words[k].trim()), [], 'missing');
    assert.deepEqual(WORDS.filter((k) => /[{}]/.test(words[k])), [], 'has a {placeholder}');
  });
}

test('ps.i18n.json, the address the admin uses for Polish, matches pl.i18n.json', () => {
  assert.deepEqual(read('ps.i18n.json'), read('pl.i18n.json'));
});

// Boards join these to a time, left to right. Without marks a digit joins the Arabic before it: "حتى 11 AM" draws "11 حتى AM".
// Open right-to-left, then space + left-to-right mark to keep the time whole. "for" embeds (202b) instead of isolating (2067):
// the older boards print "reserved for 45 minutes" as one sentence, and an isolate swaps its halves.
test('ar.i18n.json words joined to a time keep the time in order', () => {
  const words = read('ar.i18n.json');
  const open = { for: '‫', first_at: '⁧', first_meeting_at: '⁧', free_for: '⁧', free_until: '⁧', starts: '⁧', until: '⁧' };
  assert.deepEqual(Object.keys(open).filter((k) => !words[k].startsWith(open[k]) || !words[k].endsWith(' ‎')), []);
});
