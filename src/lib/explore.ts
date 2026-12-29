import type { Exercise } from '../data/types'
import type { Votes } from './store'

export interface Tally {
  total: number
  judged: number
  liked: number
}

export function tally(list: Exercise[], votes: Votes): Tally {
  const own = list.map((e) => votes[e.id]).filter(Boolean)
  return { total: list.length, judged: own.length, liked: own.filter((v) => v === 'like').length }
}

/** The next movement without a like or dislike, in the listed order, coming back round to earlier ones. */
export function nextOpen(list: Exercise[], votes: Votes, after?: string): Exercise | undefined {
  const at = list.findIndex((e) => e.id === after)
  return [...list.slice(at + 1), ...list.slice(0, at + 1)].find((e) => !votes[e.id] && e.id !== after)
}
