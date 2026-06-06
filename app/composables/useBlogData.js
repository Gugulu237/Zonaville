export function useBlogData() {
  return useAsyncData('blog-posts', () => $fetch('/api/blog'), {
    default: () => []
  })
}

export function useBlogPost(slug) {
  return useAsyncData(`blog-post-${slug}`, () => $fetch(`/api/blog/${slug}`), {
    default: () => null
  })
}
