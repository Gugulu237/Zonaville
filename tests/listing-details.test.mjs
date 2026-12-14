import test from 'node:test'
import assert from 'node:assert/strict'
import {listingExtras,visitTimestamp,providerTransitions} from '../app/utils/listingDetails.mjs'
test('category fields do not leak between rental and land',()=>{
 const land=listingExtras({category:'land',deposit:20000,bathrooms:3,plot_dimensions:'20 x 40',negotiable:true})
 assert.equal(land.deposit,null);assert.equal(land.bathrooms,null);assert.equal(land.plot_dimensions,'20 x 40')
 const rent=listingExtras({category:'rent',deposit:0,agency_fee:'',plot_dimensions:'20 x 40'})
 assert.equal(rent.deposit,0);assert.equal(rent.agency_fee,null);assert.equal(rent.plot_dimensions,null)
})
test('viewing time is Cameroon time and invalid date rejected',()=>{
 assert.equal(visitTimestamp('2027-01-18','14:30','2027-01-01'),'2027-01-18T13:30:00.000Z')
 assert.equal(visitTimestamp('2027-02-30','14:30','2027-01-01'),null)
 assert.equal(visitTimestamp('2027-01-01','24:00','2027-01-01'),null)
})
test('closed leads and non-viewing enquiries cannot be accepted as visits',()=>{
 assert.deepEqual(providerTransitions({status:'closed'}),[])
 assert.equal(providerTransitions({status:'new',kind:'enquiry'}).includes('visit_confirmed'),false)
 assert.equal(providerTransitions({status:'new',kind:'viewing',visit_at:'2027-01-18T13:30:00Z'},Date.parse('2027-01-01')).includes('visit_confirmed'),true)
})
