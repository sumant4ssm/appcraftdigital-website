/** The most columns a grid of n app tiles gets: rows of three, but four sit two
 *  by two, so no tile is left alone on a row. */
export const gridColumns = (n: number): number => (n === 4 ? 2 : 3)
