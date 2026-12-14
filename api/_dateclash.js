// What's already on the enquiry date, and what that means (Jasper, 15 Dec 2026).
//
// Only a booked WEDDING, CORPORATE or PARTY makes a date "taken": those are
// private events he can't move, so the "already booked, try Lana Fia" reply
// sends on its own. A bar gig (or anything else he could move) and his own
// calendar holds do NOT: he'd drop the bar gig or the hold to take the
// enquiry, so it gets the normal reply and he decides. He never plays two
// gigs in one day.
//
// Pure function, no network, so it can be tested on its own
// (tests/dateclash.test.mjs).

export const PRIVATE_EVENT_TYPES = new Set(['wedding', 'corporate', 'party']);

// rows:  clients on that day   { name, stage, gig_type }
// holds: calendar_events on that day { title }
// Returns the banner lines, the subject tag and the date status stored on the record.
//   status: taken | held | in_demand | free
export function dayClash(rows, holds) {
  const live = rows.filter(c => c.stage !== 'enquiry' && c.stage !== 'cancelled');
  const booked = live.filter(c => PRIVATE_EVENT_TYPES.has(c.gig_type));
  const movable = live.filter(c => !PRIVATE_EVENT_TYPES.has(c.gig_type));   // bar gigs
  const others = rows.filter(c => c.stage === 'enquiry');
  const names = list => list.map(x => x.name || x.title).join(', ');

  const parts = [];
  if (booked.length) parts.push(`DATE ALREADY BOOKED - ${names(booked)}`);
  if (movable.length) parts.push(`BAR GIG ON THIS DATE - ${names(movable)} (move it if you'd rather take this)`);
  if (holds.length) parts.push(`HOLD ON THIS DATE - ${names(holds)} (cancel the hold if you'd rather take this)`);
  if (others.length) {
    // Phrased so it can be repeated to the couple more or less verbatim:
    // "the date's still free, but someone else is looking at it too."
    parts.push(others.length === 1
      ? `1 other person is enquiring about this date (${names(others)}) - still unbooked`
      : `${others.length} other people are enquiring about this date (${names(others)}) - still unbooked`);
  }

  // The subject tag tells him which decision he's making before he opens it.
  const tag = booked.length ? '[DATE TAKEN] '
    : movable.length ? '[BAR GIG] '
    : holds.length ? '[DATE HELD] '
    : others.length ? '[DATE IN DEMAND] ' : '';
  // A bar gig is stored as 'held': his to move, like a hold.
  const status = booked.length ? 'taken'
    : (movable.length || holds.length) ? 'held'
    : others.length ? 'in_demand' : 'free';
  return { parts, tag, status };
}
