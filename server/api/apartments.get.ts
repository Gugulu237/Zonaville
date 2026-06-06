export default defineEventHandler(async () => {
  const supabase = useSupabase()
  const { data, error } = await supabase
    .from('apartments')
    .select('*')
    .eq('published', true)
    .order('sort_order', { ascending: true })
  if (error) throw createError({ statusCode: 500, statusMessage: error.message })
  return data || []
})
