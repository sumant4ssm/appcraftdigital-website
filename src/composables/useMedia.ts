import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'

/**
 * Whether a media query matches. False on the server and until mounted, so the
 * built HTML is the same for everyone; then follows the screen as it changes.
 */
export function useMedia(media: string): Ref<boolean> {
  const matches = ref(false)
  let query: MediaQueryList | undefined
  const update = (e: { matches: boolean }) => {
    matches.value = e.matches
  }
  onMounted(() => {
    if (typeof globalThis.matchMedia !== 'function') return
    query = globalThis.matchMedia(media)
    matches.value = query.matches
    query.addEventListener('change', update)
  })
  onBeforeUnmount(() => query?.removeEventListener('change', update))
  return matches
}
