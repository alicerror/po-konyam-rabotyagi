import test from 'node:test';
import assert from 'node:assert/strict';
import { keepWords } from '../src/keepWords.ts';
import { rooms, getRoom } from '../src/tripData.ts';

test('prepositions and conjunctions travel with the next word', () => {
  assert.equal(keepWords('Для поездок в офис и отель'), 'Для\u00a0поездок в\u00a0офис и\u00a0отель');
  assert.equal(keepWords('и в офис'), 'и\u00a0в\u00a0офис');
  assert.equal(keepWords('Сохраним поездку в черновиках'), 'Сохраним поездку в\u00a0черновиках');
  assert.equal(keepWords('Командировка'), 'Командировка');
});

test('room alternatives exclude the selected exception and retain distinct data', () => {
  assert.deepEqual(rooms.filter(room => room.policy === 'within').map(room => room.id), ['standard', 'deluxe', 'deluxe-plus']);
  assert.equal(getRoom('deluxe-plus').title, 'Делюкс Плюс • 34 м²');
  assert.equal(getRoom('lux').policy, 'exception');
});
