export const categories = ['stays', 'buy', 'rent', 'land']
export const regions = ['Adamaoua', 'Centre', 'East / Est', 'Far North / Extrême-Nord', 'Littoral', 'North / Nord', 'North-West / Nord-Ouest', 'West / Ouest', 'South / Sud', 'South-West / Sud-Ouest']
export const cities = ['Yaoundé', 'Douala', 'Buea', 'Limbe', 'Kribi', 'Bamenda', 'Bafoussam', 'Garoua', 'Bertoua', 'Ebolowa', 'Ngaoundéré', 'Maroua']
export const categoryText = {
  stays: ['Book a stay','Réserver un séjour','Furnished apartments and hospitality','Appartements meublés et hébergements'],
  buy: ['Buy','Acheter','Houses, apartments and investment properties','Maisons, appartements et biens d’investissement'],
  rent: ['Rent','Louer','Long-term homes and commercial rentals','Locations résidentielles et commerciales'],
  land: ['Land','Terrains','Residential, commercial and agricultural plots','Terrains résidentiels, commerciaux et agricoles']
}
export const types = {
  stays: [['furnished_apartment','Furnished apartment','Appartement meublé'],['hotel','Hotel','Hôtel'],['guest_house','Guest house','Maison d’hôtes'],['studio','Studio','Studio'],['villa','Villa','Villa'],['serviced_apartment','Serviced apartment','Résidence avec services'],['holiday_home','Holiday home','Maison de vacances'],['private_room','Private room','Chambre privée'],['resort','Resort','Complexe touristique']],
  buy: [['house','House','Maison'],['villa','Villa','Villa'],['apartment','Apartment','Appartement'],['duplex','Duplex','Duplex'],['unfinished_building','Unfinished building','Bâtiment inachevé'],['investment','Investment property','Bien d’investissement'],['commercial','Commercial building','Immeuble commercial'],['warehouse','Warehouse','Entrepôt'],['residential','Residential property','Bien résidentiel']],
  rent: [['apartment','Apartment','Appartement'],['house','House','Maison'],['studio','Studio','Studio'],['office','Office','Bureau'],['shop','Shop','Boutique'],['warehouse','Warehouse','Entrepôt'],['commercial','Commercial premises','Local commercial']],
  land: [['residential_plot','Residential plot','Terrain résidentiel'],['commercial_land','Commercial land','Terrain commercial'],['agricultural','Agricultural land','Terrain agricole'],['industrial','Industrial land','Terrain industriel'],['development','Development land','Terrain à lotir'],['investment_land','Investment land','Terrain d’investissement'],['land','Land (use unspecified)','Terrain (usage non précisé)']]
}
export function money(value, locale = 'en') {
  if (value === null || value === undefined || value === '') return '—'
  return new Intl.NumberFormat(locale === 'fr' ? 'fr-CM' : 'en-CM', { maximumFractionDigits: 0 }).format(Number(value)) + ' FCFA'
}
export function listingPath(item, locale) {
  const base = '/' + locale
  return base + (item.source === 'guesthouse' ? '/apartments/' : item.source === 'legacy' ? '/portal/' : '/marketplace/listing/') + encodeURIComponent(item.id)
}
export function normalizeSearch(value) {
  return String(value || '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()
}
export function matchListing(item, filters) {
  const q = normalizeSearch(filters.location)
  if (q && !normalizeSearch([item.location,item.city,item.neighborhood,item.region,item.title,item.title_fr].filter(Boolean).join(' ')).includes(q)) return false
  if (filters.type && item.property_type !== filters.type) return false
  for (const [key, field] of [['minPrice','price'],['maxPrice','price'],['minArea','area'],['guests','max_guests']]) {
    if (filters[key] === '' || filters[key] == null) continue
    const n = Number(filters[key])
    if (!Number.isFinite(n) || n < 0 || item[field] == null) return false
    if (key === 'maxPrice' ? Number(item[field]) > n : Number(item[field]) < n) return false
  }
  return true
}
export function labelForType(category, type, fr) {
  return types[category]?.find(row => row[0] === type)?.[fr ? 2 : 1] || type || ''
}
