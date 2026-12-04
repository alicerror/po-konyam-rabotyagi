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

import { resumeTrip } from '../src/tripFlow.ts';
import { documentSubtitles } from '../src/documentState.ts';

test('resuming a trip respects submission, unresolved housing, and missing tickets', () => {
  assert.equal(resumeTrip({submitted:true,tickets:true,ticketsConfirmed:true,housing:'declined'}), 'submittedTrip');
  assert.equal(resumeTrip({submitted:false,tickets:true,ticketsConfirmed:false,housing:'standard'}), 'tickets');
  assert.equal(resumeTrip({submitted:false,tickets:true,ticketsConfirmed:true,housing:'pending'}), 'trip');
  assert.equal(resumeTrip({submitted:false,tickets:false,ticketsConfirmed:false,housing:'standard'}), 'reviewStandard');
  assert.equal(resumeTrip({submitted:false,tickets:false,ticketsConfirmed:false,housing:'declined'}), 'withoutHotel');
});
test('documents cannot claim an unselected flight or cancelled hotel is confirmed', () => {
  const empty = documentSubtitles({ticketsAvailable:false,hotelCancelled:false,housingSelected:false,submitted:false});
  assert.equal(empty[0], 'Билеты не выбраны');
  assert.equal(empty[1], 'Проживание не выбрано');
  const cancelled = documentSubtitles({ticketsAvailable:true,hotelCancelled:true,housingSelected:false,submitted:true});
  assert.equal(cancelled[0], 'Оформлены');
  assert.equal(cancelled[1], 'Отель отменён');
  assert.equal(cancelled[2], 'Готовится');
});

import { documentActions } from '../src/documentState.ts';
test('document rows distinguish pending services from confirmed refusal', () => {
  const state = {ticketsAvailable:false,hotelCancelled:false,housingSelected:false,submitted:false};
  assert.deepEqual(documentActions(state).slice(0,2), ['tickets','hotels']);
  const declined = {...state,ticketsDeclined:true,housingDeclined:true};
  assert.deepEqual(documentActions(declined).slice(0,2), ['trip','trip']);
  assert.deepEqual(documentSubtitles(declined).slice(0,2), ['Билеты не потребуются','Жилье не потребуется']);
  assert.deepEqual(documentActions({...declined,ticketsAvailable:true,housingSelected:true}).slice(0,2), ['view','none']);
});
