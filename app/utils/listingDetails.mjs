// Shared form and display model. Optional values are never converted to zero.
export const extraFields = {
  division:'', subdivision:'', landmark:'', bathrooms:'', furnished:'', negotiable:false,
  deposit:'', agency_fee:'', rental_terms:'', ownership_documents:'', plot_dimensions:'',
  road_access:'', electricity:'', water:'', topography:'', nearby_infrastructure:''
}
const numeric = v => v===''||v===null||v===undefined?null:Number(v)
const text = v => typeof v==='string'&&v.trim()?v.trim():null
export function listingExtras(draft){
  const land=draft.category==='land', rental=draft.category==='rent'
  return {
    division:text(draft.division),subdivision:text(draft.subdivision),landmark:text(draft.landmark),
    bathrooms:land?null:numeric(draft.bathrooms),furnished:land?null:text(draft.furnished),
    negotiable:draft.category==='stays'?false:!!draft.negotiable,
    deposit:rental?numeric(draft.deposit):null,agency_fee:rental?numeric(draft.agency_fee):null,
    rental_terms:rental?text(draft.rental_terms):null,
    ownership_documents:land?text(draft.ownership_documents):null,plot_dimensions:land?text(draft.plot_dimensions):null,
    road_access:land?text(draft.road_access):null,electricity:land?text(draft.electricity):null,
    water:land?text(draft.water):null,topography:land?text(draft.topography):null,
    nearby_infrastructure:land?text(draft.nearby_infrastructure):null
  }
}
export function visitTimestamp(date,time,today){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!/^\d{2}:\d{2}$/.test(time)||date<today)return null
  const ms=Date.parse(date+'T'+time+':00+01:00')
  if(!Number.isFinite(ms)||new Date(ms+3600000).toISOString().slice(0,16)!==date+'T'+time)return null
  return new Date(ms).toISOString()
}
export function formatVisit(value,locale='en'){
  if(!value)return ''
  return new Intl.DateTimeFormat(locale==='fr'?'fr-CM':'en-CM',{timeZone:'Africa/Douala',dateStyle:'medium',timeStyle:'short'}).format(new Date(value))
}
export const leadStatus={
  new:['New','Nouvelle'],contacted:['Contacted','Contacté'],visit_confirmed:['Visit confirmed','Visite confirmée'],
  visit_declined:['Visit declined','Visite refusée'],negotiating:['Negotiating','Négociation'],completed:['Completed','Terminée'],closed:['Closed','Clôturée']
}
export const providerTransitions=(row,now=Date.now())=>{
  if(['completed','closed'].includes(row.status))return []
  const options=['contacted','negotiating','completed','closed'].filter(s=>s!==row.status)
  if(row.kind==='viewing'&&row.visit_at&&Date.parse(row.visit_at)>now&&!['visit_confirmed','visit_declined'].includes(row.status))options.unshift('visit_confirmed','visit_declined')
  return options
}
