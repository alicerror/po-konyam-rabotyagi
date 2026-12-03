import test from 'node:test';
import assert from 'node:assert/strict';
import { startTrip, confirmNoHousing, afterTickets } from '../src/tripFlow.ts';

test('both selection toggles choose the appropriate flow', () => {
  assert.equal(startTrip({ tickets: true, housing: true }), 'tickets');
  assert.equal(startTrip({ tickets: false, housing: true }), 'hotels');
  for (const tickets of [true, false]) {
    assert.equal(startTrip({ tickets, housing: false }), 'ticketsOnly');
    assert.equal(confirmNoHousing({ tickets, housing: false }), tickets ? 'tickets' : 'withoutHotel');
  }
});

test('ticket confirmation preserves the housing decision after editing', () => {
  assert.equal(afterTickets('pending'), 'trip');
  assert.equal(afterTickets('declined'), 'withoutHotel');
  assert.equal(afterTickets('standard'), 'reviewStandard');
  assert.equal(afterTickets('lux'), 'reviewLux');
});
