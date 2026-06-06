export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  const supabase = useSupabase()

  const { data, error } = await supabase
    .from('blog_posts')
    .select('*')
    .or(`slug.eq.${slug},slug_fr.eq.${slug}`)
    .eq('published', true)
    .single()

  if (error) throw createError({ statusCode: 404, statusMessage: 'Post not found' })
  return data
})
