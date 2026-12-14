// node --test tests/   (Jasper, 15 Dec 2026: only a booked wedding, corporate
// or party makes a date "taken"; bar gigs and holds are his to move.)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dayClash } from '../api/_dateclash.js';

const gig = (name, gig_type, stage = 'upcoming') => ({ name, gig_type, stage });

test('a booked wedding, corporate or party makes the date taken', () => {
  for (const t of ['wedding', 'corporate', 'party']) {
    const r = dayClash([gig('X', t)], []);
    assert.equal(r.status, 'taken', t);
    assert.equal(r.tag, '[DATE TAKEN] ', t);
  }
});

test('a bar gig does not: it is his to move, flagged as a bar gig', () => {
  const r = dayClash([gig('Fire Station', 'bar')], []);
  assert.equal(r.status, 'held');
  assert.equal(r.tag, '[BAR GIG] ');
  assert.match(r.parts[0], /BAR GIG ON THIS DATE - Fire Station/);
});

test('a calendar hold does not make it taken', () => {
  const r = dayClash([], [{ title: 'Open day' }]);
  assert.equal(r.status, 'held');
  assert.equal(r.tag, '[DATE HELD] ');
});

test('a wedding beats a bar gig on the same day', () => {
  const r = dayClash([gig('Fire Station', 'bar'), gig('Sarah & Tom', 'wedding')], []);
  assert.equal(r.status, 'taken');
});

test('enquiries and cancelled gigs never block the date', () => {
  assert.equal(dayClash([gig('A', 'wedding', 'cancelled')], []).status, 'free');
  const r = dayClash([gig('B', 'wedding', 'enquiry')], []);
  assert.equal(r.status, 'in_demand');
  assert.equal(dayClash([], []).status, 'free');
});

test('no long dashes in anything he reads', () => {
  const r = dayClash([gig('A', 'wedding'), gig('B', 'bar'), gig('C', 'party', 'enquiry')], [{ title: 'H' }]);
  assert.ok(!/[—–]/.test(r.parts.join(' ')));
});
