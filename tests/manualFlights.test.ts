import test from 'node:test';
import assert from 'node:assert/strict';
import { outboundFlights, returnFlights, validManualPair, manualBundle, filterFlights, defaultFlightFilters, flightLimit } from '../src/manualFlights.ts';

test('manual selection combines independent directions and survives serialization',()=>{
  const pair=JSON.parse(JSON.stringify({outboundId:outboundFlights[1].id,returnId:returnFlights[2].id}));
  assert.ok(validManualPair(pair));
  const {flights}=manualBundle(pair);
  assert.equal(flights[0].airline,'Аэрофлот');
  assert.equal(flights[1].airline,'S7 Airlines');
  assert.equal(flights[0].date,'15 декабря');
  assert.equal(flights[1].date,'17 декабря');
  assert.equal(flights[1].departure,'21:25');
  assert.equal(validManualPair({outboundId:returnFlights[0].id,returnId:outboundFlights[0].id}),false);
  assert.equal(validManualPair({outboundId:'missing',returnId:returnFlights[0].id}),false);
});
test('flight filters enforce budget, baggage, direction type and airline together',()=>{
  const results=filterFlights(returnFlights,{...defaultFlightFilters,limit:true,baggage:true,direct:true,airlines:['S7 Airlines']});
  assert.equal(results.length,1);
  assert.ok(results.every(f=>f.price<=flightLimit&&f.baggageKg>0&&f.stops===0&&f.airline==='S7 Airlines'));
  assert.ok(filterFlights(returnFlights,{...defaultFlightFilters,limit:false}).some(f=>f.price>flightLimit));
  const early=filterFlights(outboundFlights,{...defaultFlightFilters,sort:'departure'});
  assert.equal(early[0].departure,'06:21');
});
test('manual schedules have consistent duration and routes',()=>{
  const minutes=(s:string)=>Number(s.slice(0,2))*60+Number(s.slice(3));
  for(const f of [...outboundFlights,...returnFlights]) assert.equal(minutes(f.arrival)-minutes(f.departure),f.durationMinutes);
  assert.ok(outboundFlights.every(f=>f.to==='KZN' && f.from==='SVO'));
  assert.ok(returnFlights.every(f=>f.to==='SVO' && f.from==='KZN'));
});
