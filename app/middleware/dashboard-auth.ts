export default defineNuxtRouteMiddleware((to) => {
  // Only runs on client — localStorage is unavailable server-side
  if (import.meta.server) return

  // Don't gate the login page itself
  if (to.path.endsWith('/dashboard/login')) return

  if (typeof localStorage === 'undefined') return

  if (localStorage.getItem('zv_dash_auth') !== '1') {
    const locale = to.path.startsWith('/fr/') ? 'fr' : 'en'
    return navigateTo(`/${locale}/dashboard/login`, { replace: true })
  }
})
