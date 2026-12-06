export type Tab = 'home' | 'history'

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'home', label: 'Home', icon: 'M4 11l8-7 8 7v9H4z' },
  { id: 'history', label: 'History', icon: 'M12 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16M12 8v4l3 2' },
]

/** The bottom tab bar. Only two tabs, so it stays calm. */
export function Tabs({ current, onChange }: { current: Tab; onChange: (tab: Tab) => void }) {
  return (
    <nav className="sticky bottom-0 -mx-5 mt-2 flex justify-around border-t border-line bg-paper px-5 pt-2.5 pb-[max(10px,env(safe-area-inset-bottom))]">
      {TABS.map((t) => {
        const active = t.id === current
        return (
          <button
            key={t.id}
            type="button"
            aria-current={active ? 'page' : undefined}
            onClick={() => onChange(t.id)}
            className={`flex min-h-11 min-w-16 flex-col items-center gap-0.5 text-xs ${active ? 'font-semibold text-ink' : 'text-ink-soft'}`}
          >
            <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d={t.icon} />
            </svg>
            {t.label}
          </button>
        )
      })}
    </nav>
  )
}
