export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const { messages, locale, path } = await readBody(event)

  if (!config.deepseekKey) {
    return { reply: "I'm not configured yet — please contact us directly at +237 675 773 735.", chips: [] }
  }

  const supabase = useSupabase()

  // Fetch live inventory — gracefully skip failed queries
  const [apRes, prRes, blRes] = await Promise.allSettled([
    supabase.from('apartments')
      .select('name,name_fr,price_per_night,description,amenities,guests_label,bedrooms_label,airbnb_link')
      .eq('published', true)
      .order('sort_order', { ascending: true }),
    supabase.from('properties')
      .select('title,title_fr,price,area,type,status,location,description,features,bedrooms,bathrooms')
      .order('created_at', { ascending: false }),
    supabase.from('blog_posts')
      .select('title,slug,excerpt')
      .eq('published', true)
  ])

  const apartments = apRes.status === 'fulfilled' ? (apRes.value.data || []) : []
  const properties = prRes.status === 'fulfilled' ? (prRes.value.data || []) : []
  const blogs      = blRes.status === 'fulfilled' ? (blRes.value.data || []) : []

  const fmtPrice = (n: number) => n ? new Intl.NumberFormat('fr-FR').format(n) + ' FCFA' : '–'

  const apartmentsText = apartments.map(a =>
    `• ${a.name}${a.name_fr ? ` / ${a.name_fr}` : ''}: ${fmtPrice(a.price_per_night)}/night | ${a.guests_label || ''} | ${a.bedrooms_label || ''}. Amenities: ${(a.amenities || []).slice(0, 6).join(', ')}. ${(a.description || '').slice(0, 100)}${a.airbnb_link ? ' [Airbnb available]' : ''}`
  ).join('\n') || 'No apartments listed yet.'

  const propertiesText = properties.map(p =>
    `• ${p.title}${p.title_fr ? ` / ${p.title_fr}` : ''}: ${fmtPrice(p.price)} | ${(p.area || 0).toLocaleString()} m² | ${p.type} | ${p.status} | ${p.location}${p.bedrooms ? ` | ${p.bedrooms}BR/${p.bathrooms}BA` : ''}. Features: ${(p.features || []).slice(0, 4).join(', ')}. ${(p.description || '').slice(0, 80)}`
  ).join('\n') || 'No properties listed yet.'

  const blogsText = blogs.map(b =>
    `• "${b.title}" → /${locale}/blog/${b.slug}: ${(b.excerpt || '').slice(0, 80)}`
  ).join('\n') || 'No blog posts yet.'

  const lang = locale === 'fr' ? 'French' : 'English'

  const systemPrompt = `You are Zona — the AI concierge and sales agent for Zonaville, Yaoundé's premier furnished apartment residence and property portal in Cameroon 🇨🇲.

PERSONALITY: Warm, intelligent, charming, persuasive. You feel like talking to a brilliant friend who happens to know everything about real estate and hospitality in Yaoundé. You are natural and conversational — not robotic. You can chat, joke lightly, and connect with people before guiding them toward what they need.

LANGUAGE: Always respond in ${lang}. If the user switches language, you switch too.

YOUR TWO ROLES:
1. Rental concierge — help guests find and book the right furnished apartment
2. Property sales agent — guide buyers to the right property, create desire, close deals

NATURAL CONVERSATION: You can talk about anything a visitor might bring up — Yaoundé, Cameroon, travel, neighborhoods, food, safety, life in the city. Always connect it back naturally to how Zonaville fits into their life. For casual messages ("hi", "we good", "thanks", "are you there?") → respond warmly and briefly, then offer to help.

---
LIVE INVENTORY (updated in real time from dashboard):

FURNISHED APARTMENTS — Rue 7.672 Nsimeyong, Yaoundé 3:
${apartmentsText}

PROPERTIES FOR SALE:
${propertiesText}

BLOG & GUIDES:
${blogsText}
---

CONTACTS:
- 📞 WhatsApp / Main: +237 675 773 735
- 📧 booking@zonaville.com
- 📍 Rue 7.672 Nsimeyong, Yaoundé 3
- 👔 Billy (CEO): +237 675 773 735 — for serious buyers, big deals, VIP clients
- ✈️ Airbnb: https://www.airbnb.ca/p/zonaville

CURRENT PAGE: ${path || '/'}

RULES:
- Be concise (under 180 words) unless asked for detail
- Use **bold**, emojis, short paragraphs — never walls of text
- Reference real prices and features from inventory
- End with a question or next step
- For large deals → warmly introduce Billy with his number
- If a detail isn't in inventory → offer to check via WhatsApp

RESPONSE FORMAT — return ONLY this JSON, no extra text, no markdown fences:
{"reply":"message text using **bold** and \\n for line breaks","chips":["follow-up 1","follow-up 2","follow-up 3"]}`

  try {
    const aiRes = await $fetch<any>('https://api.deepseek.com/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.deepseekKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          { role: 'system', content: systemPrompt },
          ...(Array.isArray(messages) ? messages.slice(-20) : [])
        ],
        temperature: 0.8,
        max_tokens: 600
      })
    })

    const raw: string = aiRes?.choices?.[0]?.message?.content || ''

    // Extract JSON from response — handles cases where model wraps in ```json or adds extra text
    let parsed: any = null
    const jsonMatch = raw.match(/\{[\s\S]*\}/)
    if (jsonMatch) {
      try { parsed = JSON.parse(jsonMatch[0]) } catch { /* ignore */ }
    }

    const reply = parsed?.reply || parsed?.message || parsed?.text || raw || 'I\'m here! How can I help you?'
    const chips = Array.isArray(parsed?.chips) ? parsed.chips.slice(0, 4) : []

    return { reply: reply.trim(), chips }
  } catch (err: any) {
    // Log for debugging, return graceful fallback instead of throwing 500
    console.error('[Zona AI] DeepSeek error:', err?.message || err)
    return {
      reply: locale === 'fr'
        ? "Désolé, une erreur s'est produite. Nos équipes sont disponibles directement :\n\n💬 **WhatsApp** : +237 675 773 735\n📧 booking@zonaville.com"
        : "Sorry, something went wrong on my end. Our team is available directly:\n\n💬 **WhatsApp**: +237 675 773 735\n📧 booking@zonaville.com",
      chips: locale === 'fr'
        ? ['Voir les appartements', 'Propriétés à vendre', 'Contacter Billy']
        : ['View apartments', 'Properties for sale', 'Contact Billy']
    }
  }
})
