const SITE_URL = 'https://zonaville.com'
const LOCALES = ['en', 'fr']

const APARTMENT_KEYS = ['full_option', 'furnished_2br', 'classic_1br', 'one_br', 'classic_modern']

const BLOG_SLUGS = [
  'discover-damas-yaounde',
  '7-beautiful-sceneries-yaounde',
  'zonaville-top-choice-affordable-furnished-apartments',
  'cameroonian-hospitality-damas',
  'top-10-tourist-attractions-yaounde'
]

const PORTAL_PROPERTY_IDS = [
  'nsimeyong-plot-001',
  'damas-land-002',
  'mfou-land-003',
  'omnisport-land-004',
  'soa-land-005',
  'bastos-villa-001',
  'nsimeyong-apt-002',
  'mvan-house-003',
  'centre-ville-apt-004'
]

const STATIC_PATHS = [
  ...['stays','buy','rent','land'].map(category => ({ path: '/marketplace/' + category, priority: '0.9', changefreq: 'weekly' })),
  { path: '', priority: '1.0', changefreq: 'weekly' },
  { path: '/apartments', priority: '0.9', changefreq: 'weekly' },
  { path: '/portal', priority: '0.9', changefreq: 'weekly' },
  { path: '/contact', priority: '0.8', changefreq: 'monthly' },
  { path: '/about', priority: '0.7', changefreq: 'monthly' },
  { path: '/blog', priority: '0.8', changefreq: 'weekly' },
  { path: '/sitemap', priority: '0.3', changefreq: 'monthly' }
]

function buildUrl(locale: string, path: string, priority: string, changefreq: string, altLocale: string): string {
  const loc = `${SITE_URL}/${locale}${path}`
  const altLoc = `${SITE_URL}/${altLocale}${path}`
  return `
  <url>
    <loc>${loc}</loc>
    <xhtml:link rel="alternate" hreflang="${locale}" href="${loc}"/>
    <xhtml:link rel="alternate" hreflang="${altLocale}" href="${altLoc}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE_URL}/en${path}"/>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`
}

export default defineEventHandler((event) => {
  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  setHeader(event, 'Cache-Control', 'public, max-age=3600')

  const urls: string[] = []

  for (const locale of LOCALES) {
    const alt = locale === 'en' ? 'fr' : 'en'

    for (const { path, priority, changefreq } of STATIC_PATHS) {
      urls.push(buildUrl(locale, path, priority, changefreq, alt))
    }

    for (const key of APARTMENT_KEYS) {
      urls.push(buildUrl(locale, `/apartments/${key}`, '0.85', 'weekly', alt))
    }

    for (const slug of BLOG_SLUGS) {
      urls.push(buildUrl(locale, `/blog/${slug}`, '0.7', 'monthly', alt))
    }

    for (const id of PORTAL_PROPERTY_IDS) {
      urls.push(buildUrl(locale, `/portal/${id}`, '0.8', 'weekly', alt))
    }
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>`
})
