import test from 'node:test'
import assert from 'node:assert/strict'
import { createHmac, randomUUID } from 'node:crypto'
import { createServer } from 'node:http'
import { Bachs } from '@bachs/sdk'
import { cardPrice, currentPayment, validDeposit } from '../shared/utils/deposit.mjs'
import {
  openCheckout, checkoutOrigin, checkoutRequest, validOrderRequest, configureBachs, readBachsEvent, verifiedStatus
} from '../server/payments/bachs.mjs'

const id = randomUUID()
const payment = {id, amount:10000, charge_amount:10000, currency:'XAF', method:'mobile_money', locale:'fr', created_at:new Date().toISOString()}
const card = {...payment,method:'card',currency:'EUR',charge_amount:15.24}
const reference = 'zv_deposit_' + id
const data = {checkout_id:'chk_test', charge_id:'ch_stub', reference, status:'SUCCEEDED', amount:'10000', currency:'XAF'}
const event = {id:'evt_abc', type:'collection.succeeded', created_at:payment.created_at, organization_id:'acct_demo', data}
const result = {checkout_id:data.checkout_id, reference, amount:'10000.00', currency:'XAF', payment_status:'succeeded', status:'completed'}
const secret = randomUUID()
const stamp = Math.floor(Date.now()/1000)
function signed(e, t=stamp) {
  const raw = Buffer.from(JSON.stringify(e, null, 2))
  const hmac = createHmac('sha256', secret).update(t + '.').update(raw).digest('hex')
  return [raw, {'x-bachs-signature-v2':'t='+t+',v1='+'0'.repeat(64)+',v1='+hmac}, secret]
}
const verified = readBachsEvent(...signed(event))
test('only whole FCFA deposits up to the confirmed total', () => {
  for (const x of [0,-1,'5',100.1,Infinity,31000]) assert.equal(validDeposit(x,30000),false)
  assert.equal(validDeposit(30000,30000),true)
  assert.equal(cardPrice(10000),'15.24')
  assert.equal(cardPrice(655957),'1000.00')
  assert.equal(cardPrice(1),null)
})
test('only the booking ID, method and supported locale may come from the guest', () => {
  const input={method:'mobile_money',locale:'fr'}
  assert.ok(validOrderRequest(id,input,false))
  assert.ok(!validOrderRequest(id,{...input,method:'card'},false))
  assert.ok(validOrderRequest(id,{...input,method:'card'},true))
  for (const extra of [{amount:1},{guestId:id},{status:'paid'},{locale:'..'},{method:'bank'},{currency:'USD'}]) {
    assert.ok(!validOrderRequest(id,{...input,...extra},true))
  }
})
test('no live calls from missing or mismatched configuration', () => {
  const config = {public:{bachsMode:'sandbox'},bachsApiKey:'sk_sandbox_'+randomUUID(),bachsWebhookSecret:secret,supabaseSecretKey:randomUUID()}
  assert.equal(configureBachs(config).sdk.environment,'sandbox')
  assert.equal(configureBachs({...config,bachsApiKey:'sk_live_'+randomUUID()}),null)
  assert.equal(configureBachs({...config,bachsWebhookSecret:''}),null)
  assert.equal(configureBachs({...config,public:{bachsMode:'off'}}),null)
})
test('Bachs requests pin the amount, corridor and currency without passing personal details', () => {
  const m=checkoutRequest(payment,'https://example.org')
  assert.deepEqual(m.pricing,{amount:'10000',currency:'XAF'})
  assert.deepEqual(m.payment_method_types,['MOMO_XAF'])
  assert.equal(m.success_url,'https://example.org/fr/marketplace/account')
  assert.equal(m.customer,undefined)
  const c=checkoutRequest(card,'')
  assert.deepEqual(c.pricing,{amount:'15.24',currency:'EUR'})
  assert.deepEqual(c.payment_method_types,['USD_CARD'])
  assert.equal(c.success_url,undefined)
  assert.throws(()=>checkoutRequest({...card,charge_amount:15.25},''))
})
test('refuse off-site checkout URLs and live/sandbox mixups', () => {
  for (const u of ['https://checkout.bachs.io.example.com/c/X','https://user@checkout.bachs.io/c/X','http://checkout.bachs.io/c/X','https://sandbox-checkout.bachs.io/c/X','https://checkout.bachs.io/other']) {
    assert.throws(()=>checkoutOrigin(u,'bachs_production'))
  }
})
test('official Bachs SDK creates an idempotent checkout against a local test server', async t => {
  const requests = []
  const mock=createServer(async (req,res)=>{
    let body=''
    for await (const c of req) body+=c
    requests.push({path:req.url, key:req.headers['idempotency-key'],body})
    res.setHeader('Content-Type','application/json')
    res.end(JSON.stringify({checkout_id:'chk_test',checkout_url:'https://checkout.bachs.io/c/abc123',reference,status:'open',created_at:payment.created_at,expires_at:new Date(Date.now()+60000).toISOString()}))
  })
  await new Promise(resolve=>mock.listen(0,'127.0.0.1',resolve))
  t.after(()=>mock.close())
  const sdk=new Bachs({apiKey:'sk_sandbox_'+randomUUID(),baseURL:'http://127.0.0.1:'+mock.address().port,logLevel:'off'})
  for(let i=0;i<2;i++) assert.equal((await openCheckout({sdk,site:'',gateway:'bachs_sandbox'},payment)).session.checkout_id,'chk_test')
  assert.deepEqual(requests[0],requests[1])
  assert.equal(requests[0].key,reference)
  assert.equal(requests[0].path,'/v1/checkout-sessions')
  await assert.rejects(()=>openCheckout({sdk,site:''},{...payment,created_at:'2021-01-01T00:00:00Z'}))
  assert.equal(requests.length,2)
})
test('raw byte webhook verification handles rotation, tampering, replay window and unrelated events', () => {
  assert.equal(verified.paymentId,id)
  const [raw, headers] = signed(event)
  assert.throws(()=>readBachsEvent(Buffer.concat([raw,Buffer.from(' ')]),headers,secret))
  assert.throws(()=>readBachsEvent(...signed(event,stamp-305)))
  assert.throws(()=>readBachsEvent(...signed(event,stamp+305)))
  assert.throws(()=>readBachsEvent(raw,{},secret))
  assert.equal(readBachsEvent(...signed({...event,type:'payout.paid'})),null)
  assert.equal(readBachsEvent(...signed({...event,account:'acct_other'})),null)
})
test('only signed and independently verified matching payments earn deposit credit', () => {
  assert.equal(verifiedStatus(payment,verified,result),'paid')
  const completed = {...verified,type:'checkout.completed',data:{...data,status:'completed',payment_status:'paid'}}
  assert.equal(verifiedStatus(payment,completed,result),'paid')
  for(const mismatch of [{payment_method:'CARD'},{amount:'9999.99'},{currency:'EUR'},{checkout_id:'chk_other'},{reference:'wrong'},{charge:{amount:'1',currency:'XAF',status:'succeeded'}}]){
    assert.equal(verifiedStatus(payment,verified,{...result,...mismatch}),'review')
  }
  for(const mismatch of [{amount:'0'},{currency:'EUR'},{status:'OVERPAID'},{charge_id:null}]) {
    assert.equal(verifiedStatus(payment,{...verified,data:{...data,...mismatch}},result),'review')
  }
  assert.equal(verifiedStatus(payment,verified,{...result,charge:{status:'succeeded',amount:'10000',amount_paid:'10',currency:'XAF'}}),'review')
  assert.throws(()=>verifiedStatus(payment,verified,{...result,status:'open'}))
  assert.equal(verifiedStatus(card,{...verified,data:{...data,amount:'15.24',currency:'EUR'}},{...result,amount:'15.24',currency:'EUR'}),'paid')
})
test('failed charge stays pending on an open checkout and stale events cannot replace review', () => {
  const failed={...verified,type:'collection.failed'}
  assert.equal(verifiedStatus(payment,failed,{...result,status:'open',payment_status:'failed'}),'pending')
  assert.equal(verifiedStatus(payment,failed,{...result,status:'expired',payment_status:'failed'}),'failed')
  assert.equal(currentPayment([{status:'failed'},{status:'paid'},{status:'review'}]).status,'review')
})
