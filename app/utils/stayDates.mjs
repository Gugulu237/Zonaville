// Calendar-day arithmetic in the property's time zone, never browser DST arithmetic.
export function cameroonToday(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {timeZone:'Africa/Douala', year:'numeric', month:'2-digit', day:'2-digit'}).formatToParts(now)
  const part = type => parts.find(p=>p.type===type)?.value
  return [part('year'),part('month'),part('day')].join('-')
}
function dateMs(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return NaN
  const ms = Date.parse(value+'T00:00:00Z')
  if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0,10)!==value) return NaN
  return ms
}
export function nightsBetween(start,end) {
  const n=(dateMs(end)-dateMs(start))/86400000
  return Number.isInteger(n)&&n>0?n:0
}
export function nextDate(value) {
  const ms=dateMs(value)
  return Number.isFinite(ms)?new Date(ms+86400000).toISOString().slice(0,10):''
}
export function validStay(start,end,guests,options={}) {
  const today=options.today||cameroonToday()
  const nights=nightsBetween(start,end)
  const guestCount=Number(guests)
  return !!nights && start>=today && nights>=(options.minNights??1) && nights<=(options.maxNights??365) && Number.isInteger(guestCount)&&guestCount>=1&&guestCount<=(options.maxGuests??200) && (dateMs(start)-dateMs(today))/86400000<=730
}
export function stayEstimate(start,end,rate,fee=0) {
  const nights=nightsBetween(start,end)
  const nightly=Number(rate), cleaning=Number(fee)
  if(!nights || rate==null || rate==='' || !Number.isSafeInteger(nightly)||nightly<1||!Number.isSafeInteger(cleaning)||cleaning<0) return null
  const subtotal=nightly*nights,total=subtotal+cleaning
  return Number.isSafeInteger(total)?{nights,nightly,subtotal,cleaning,total}:null
}
export function stayPreferences(query={},maxGuests=200) {
  const today=cameroonToday()
  const start=typeof query.checkin==='string'&&Number.isFinite(dateMs(query.checkin))&&query.checkin>=today&&((dateMs(query.checkin)-dateMs(today))/86400000)<=730?query.checkin:''
  const end=typeof query.checkout==='string'&&start&&nightsBetween(start,query.checkout)>0&&nightsBetween(start,query.checkout)<=365?query.checkout:''
  const g=typeof query.guests==='string'||typeof query.guests==='number'?Number(query.guests):1
  return {checkin:start,checkout:end,guests:Number.isInteger(g)&&g>=1&&g<=maxGuests?g:1}
}
