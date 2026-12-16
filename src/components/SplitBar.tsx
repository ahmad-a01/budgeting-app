import type { Split } from '../lib/budget'

interface SplitBarProps {
  split: Split
  /** Bar height in px. */
  height?: number
  className?: string
  label?: string
}

/** Sortwell's signature shape (the ring in the logo is this bar bent into a circle): needs, savings and wants as one bar. */
export function SplitBar({ split, height = 12, className = '', label }: SplitBarProps) {
  const name = label ?? `Needs ${split.needs}%, savings ${split.future}%, wants ${split.wants}%`
  return (
    <div
      role="img"
      aria-label={name}
      className={`flex overflow-hidden rounded-full bg-line shadow-[inset_0_1px_2px_rgba(42,36,32,0.15)] ${className}`}
      style={{ height }}
    >
      <div className="bg-needs transition-[width] duration-500 ease-out" style={{ width: `${split.needs}%` }} />
      <div className="bg-future transition-[width] duration-500 ease-out" style={{ width: `${split.future}%` }} />
      <div className="bg-wants transition-[width] duration-500 ease-out" style={{ width: `${split.wants}%` }} />
    </div>
  )
}
