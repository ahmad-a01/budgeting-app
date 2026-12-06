import type { ChartPoint } from '../lib/history'

/** The bucket colours as plain values, for drawing in SVG. Same as the tokens in index.css. */
const SERIES = [
  { key: 'needs', name: 'Needs', color: 'var(--color-needs)' },
  { key: 'future', name: 'Future you', color: 'var(--color-future)' },
  { key: 'wants', name: 'Wants', color: 'var(--color-wants)' },
] as const

const W = 310
const H = 180
const LEFT = 32
const RIGHT = 296
const TOP = 10
const BOTTOM = 150
const MAX = 70 // the chart shows 0–70% of income; anything above sits on the top edge

const shortMonth = (key: string) =>
  new Date(Number(key.slice(0, 4)), Number(key.slice(5)) - 1).toLocaleString('en-US', { month: 'short' })

/** Share of income per bucket over the months: one line each, in the bucket colours. */
export function LineChart({ points }: { points: ChartPoint[] }) {
  const x = (i: number) => (points.length === 1 ? (LEFT + RIGHT) / 2 : LEFT + 8 + (i * (RIGHT - LEFT - 16)) / (points.length - 1))
  const y = (v: number) => BOTTOM - (Math.min(v, MAX) / MAX) * (BOTTOM - TOP)
  const last = points[points.length - 1]
  const first = points[0]
  const summary = SERIES.map((s) => `${s.name} ${first[s.key]}% to ${last[s.key]}%`).join(', ')

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-x-3.5 gap-y-1.5 text-[13px] text-ink-soft">
        {SERIES.map((s) => (
          <span key={s.key} className="flex items-center gap-1.5">
            <i className="h-[3px] w-4 rounded-full" style={{ background: s.color }} />
            {s.name} <b className="text-ink">{last[s.key]}%</b>
          </span>
        ))}
      </div>
      <svg
        role="img"
        aria-label={`Share of income by month, ${shortMonth(first.month)} to ${shortMonth(last.month)}: ${summary}.`}
        viewBox={`0 0 ${W} ${H}`}
        className="block h-auto w-full font-sans"
      >
        {[0, 20, 40, 60].map((v) => (
          <g key={v}>
            <line x1={LEFT} x2={W - 10} y1={y(v)} y2={y(v)} stroke="var(--color-line)" strokeWidth="1" />
            <text x="0" y={y(v) + 4} fontSize="11" fill="var(--color-ink-soft)">
              {v}%
            </text>
          </g>
        ))}
        {points.map((p, i) => (
          <text
            key={p.month}
            x={x(i)}
            y="172"
            textAnchor="middle"
            fontSize="12"
            fontWeight={i === points.length - 1 ? 600 : 400}
            fill={i === points.length - 1 ? 'var(--color-ink)' : 'var(--color-ink-soft)'}
          >
            {shortMonth(p.month)}
          </text>
        ))}
        {SERIES.map((s) => (
          <g key={s.key}>
            <polyline
              points={points.map((p, i) => `${x(i)},${y(p[s.key])}`).join(' ')}
              fill="none"
              stroke={s.color}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {points.map((p, i) => {
              const latest = i === points.length - 1
              return (
                <circle
                  key={p.month}
                  cx={x(i)}
                  cy={y(p[s.key])}
                  r={latest ? 5 : 3.5}
                  fill={latest ? s.color : 'var(--color-card)'}
                  stroke={s.color}
                  strokeWidth="2.5"
                />
              )
            })}
          </g>
        ))}
      </svg>
    </div>
  )
}
