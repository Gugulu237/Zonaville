export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.directive('reveal', {
    getSSRProps() {
      return {}
    },
    mounted(el) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              el.classList.add('visible')
              observer.unobserve(el)
            }
          })
        },
        { threshold: 0.12 }
      )
      observer.observe(el)
    }
  })
})
