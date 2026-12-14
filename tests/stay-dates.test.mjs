import test from 'node:test'
import assert from 'node:assert/strict'
import {cameroonToday,nightsBetween,nextDate,validStay,stayEstimate,stayPreferences} from '../app/utils/stayDates.mjs'
test('Cameroon midnight rather than browser or UTC day',()=>assert.equal(cameroonToday(new Date('2026-12-14T23:30:00Z')),'2026-12-15'))
test('Calendar nights and leap day',()=>{
  assert.equal(nightsBetween('2028-02-28','2028-03-01'),2)
  assert.equal(nightsBetween('2027-01-18','2027-02-15'),28)
  assert.equal(nextDate('2028-02-29'),'2028-03-01')
})
test('Invalid or backwards dates rejected',()=>{
  assert.equal(nightsBetween('2027-02-30','2027-03-05'),0)
  assert.equal(nightsBetween('2027-02-05','2027-02-05'),0)
  assert.equal(nightsBetween('2027-02-05','2027-02-04'),0)
})
test('Integer FCFA itemisation',()=>assert.deepEqual(stayEstimate('2027-01-18','2027-02-15',15000,2500),{nights:28,nightly:15000,subtotal:420000,cleaning:2500,total:422500}))
test('Missing or invalid price not represented as free',()=>{
  assert.equal(stayEstimate('2027-01-18','2027-01-19',null),null)
  assert.equal(stayEstimate('2027-01-18','2027-01-19',-1),null)
  assert.equal(stayEstimate('2027-01-18','2027-01-19',5000,1.5),null)
})
test('Stay and capacity restrictions',()=>{
  const opts={today:'2027-01-18',minNights:2,maxNights:30,maxGuests:4}
  assert.equal(validStay('2027-01-18','2027-02-15',4,opts),true)
  assert.equal(validStay('2027-01-17','2027-01-19',2,opts),false)
  assert.equal(validStay('2027-01-18','2027-01-19',2,opts),false)
  assert.equal(validStay('2027-01-18','2027-01-20',5,opts),false)
  assert.equal(validStay('2027-01-18','2027-01-20',1.5,opts),false)
  assert.equal(validStay('2030-01-18','2030-01-20',1,opts),false)
})
test('Malformed URL preferences are discarded',()=>{
  assert.deepEqual(stayPreferences({checkin:['2027-01-18'],checkout:'2027-01-20',guests:'99'},4),{checkin:'',checkout:'',guests:1})
})
