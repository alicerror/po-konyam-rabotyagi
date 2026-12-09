import test from 'node:test';
import assert from 'node:assert/strict';
import { ticketBundles } from '../src/tripData.ts';

const minutes = (time: string) => { const [h, m] = time.split(':').map(Number); return h * 60 + m; };
test('recommendation schedules preserve routes and duration', () => {
  for (const { flights } of ticketBundles) {
    assert.equal(flights[0].date, '15 декабря');
    assert.equal(flights[1].date, '17 декабря');
    assert.equal(flights[0].to, flights[1].from);
    assert.equal(flights[0].from, flights[1].to);
    for (const flight of flights) assert.equal(minutes(flight.arrival) - minutes(flight.departure), flight.durationMinutes);
  }
});
test('recommendation chips correspond to distinct round trips', () => {
  const total = (index: number) => ticketBundles[index].flights.reduce((sum, flight) => sum + flight.durationMinutes, 0);
  assert.ok(minutes(ticketBundles[0].flights[1].departure) < minutes('12:00'));
  assert.ok(total(0) < total(1) && total(0) < total(2));
  assert.ok(ticketBundles.every((bundle, index) => index === 1 || minutes(bundle.flights[1].departure) < minutes(ticketBundles[1].flights[1].departure)));
  assert.equal(new Set(ticketBundles.map(bundle => bundle.flights[0].departure)).size, 3);
  assert.equal(new Set(ticketBundles.map(bundle => bundle.flights[0].avatar)).size, 3);
});
