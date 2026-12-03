import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'

/**
 * True on screens with no hover (touch screens), where effects that wait for
 * the pointer must show their result at once. False on the server and until
 * mounted, so the built HTML is the same for everyone; follows changes.
 */
export function useHoverNone(): Ref<boolean> {
  const hoverNone = ref(false)
  let query: MediaQueryList | undefined
  const update = (e: { matches: boolean }) => {
    hoverNone.value = e.matches
  }
  onMounted(() => {
    if (typeof globalThis.matchMedia !== 'function') return
    query = globalThis.matchMedia('(hover: none)')
    hoverNone.value = query.matches
    query.addEventListener('change', update)
  })
  onBeforeUnmount(() => query?.removeEventListener('change', update))
  return hoverNone
}
