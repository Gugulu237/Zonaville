export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  const supabase = useSupabase()
  const { data, error } = await supabase
    .from('apartments')
    .select('*')
    .eq('id', id)
    .eq('published', true)
    .single()
  if (error) throw createError({ statusCode: 404, statusMessage: 'Apartment not found' })
  return data
})
