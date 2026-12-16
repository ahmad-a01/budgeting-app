import type { CSSProperties } from 'react'

/** Stagger an entrance: give a piece a delay so it rises a moment after the one before. */
export const after = (ms: number) => ({ '--delay': `${ms}ms` }) as CSSProperties

/** True when the phone's Reduce Motion setting is on. */
export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}
