// What's on the day before and the day after an enquiry's date (Jasper,
// 14 Dec 2026): "sometimes I do have a wedding the next day or the day
// before, and if it's in, like, say, Nelson, it might be too far away".
//
// Information only. It never changes the [DATE TAKEN] tag, date_status or
// which reply the couple gets - a gig the day before doesn't make the date
// taken, Jasper decides. Each line starts with "⚠" so the Lana details email
// (coupleMessage in the dashboard's _shared/enquiry-reply.ts) strips it like
// the other dashboard notes.
//
// The leading underscore keeps Vercel from serving this file as a route.

// 'YYYY-MM-DD' -> the same shape, n days away. UTC so a daylight-saving
// change can't skip or repeat a day.
export function shiftDay(ymd, n) {
  const d = new Date(ymd + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

// "Fri 9 Apr"
function shortLabel(ymd) {
  const d = new Date(ymd + 'T00:00:00Z');
  const wd = d.toLocaleDateString('en-NZ', { weekday: 'short', timeZone: 'UTC' });
  const dm = d.toLocaleDateString('en-NZ', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  return `${wd} ${dm}`;
}

// clients rows: { name, stage, event_date, venue, event_location }
// holds rows:   { title, event_date, location }
// Returns lines like "⚠ Day before (Fri 9 Apr): Sarah & Tom - Nelson".
// Only real bookings and Jasper's own holds count; other enquiries don't.
export function neighbourLines(eventDate, clients = [], holds = []) {
  const lines = [];
  for (const [n, label] of [[-1, 'Day before'], [1, 'Day after']]) {
    const day = shiftDay(eventDate, n);
    const items = [
      ...clients
        .filter(c => c.event_date === day && c.stage !== 'enquiry' && c.stage !== 'cancelled')
        .map(c => [c.name, (c.event_location || c.venue || '').trim()]),
      ...holds
        .filter(h => String(h.event_date).slice(0, 10) === day)
        .map(h => [`Hold: ${h.title}`, (h.location || '').trim()]),
    ].map(([who, where]) => `${who} - ${where || 'location not set'}`);
    if (items.length) lines.push(`⚠ ${label} (${shortLabel(day)}): ${items.join('; ')}`);
  }
  return lines;
}
