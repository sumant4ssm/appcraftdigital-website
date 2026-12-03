const WORDS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten']

/** "Three" for 3; digits above ten ("11"). `lower` gives "three". */
export function countWord(n: number, opts: { lower?: boolean } = {}): string {
  const word = WORDS[n] ?? String(n)
  return opts.lower ? word.toLowerCase() : word
}
