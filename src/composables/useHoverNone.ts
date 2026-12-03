import type { Ref } from 'vue'
import { useMedia } from './useMedia'

/**
 * True on screens with no hover (touch screens), where effects that wait for
 * the pointer must show their result at once. False on the server and until
 * mounted, so the built HTML is the same for everyone; follows changes.
 */
export function useHoverNone(): Ref<boolean> {
  return useMedia('(hover: none)')
}
