import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { SplitBar } from '../components/SplitBar'
import { Toast } from '../components/Toast'
import { Tabs, type Tab } from '../components/Tabs'
import { Card, Eyebrow, Screen, TextButton } from '../components/ui'
import { InstallSheet } from '../components/InstallSheet'
import { shouldOffer, useInstall } from '../lib/install'
import { appearanceSentence, onPhoneThemeChange, phoneIsDark, type Appearance } from '../lib/appearance'
import { backupAge, downloadCopy, reminderSentence } from '../lib/backup'
import { formatCents } from '../lib/money'
import { isPlanned, monthName } from '../lib/month'
import { importBackup, type BackupReminder, type TallyData } from '../lib/storage'

interface Props {
  data: TallyData
  today: Date
  /** This calendar month, "2026-12". */
  currentKey: string
  /** Change this month's income and split. */
  onEditMonth: () => void
  onEditSplit: () => void
  onEditBills: () => void
  onBackedUp: () => void
  onReminderChange: (reminder: BackupReminder) => void
  onAppearanceChange: (appearance: Appearance) => void
  onRestore: (data: TallyData) => void
  onStartOver: () => void
  onTab: (tab: Tab) => void
}

const icon = (d: string) => (
  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
)

/** Light and Dark share a row; Match phone gets the full width below, so its longer name fits. */
const APPEARANCE_CHOICES: [Appearance, string, string][] = [
  ['light', 'Light', 'M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4'],
  ['dark', 'Dark', 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z'],
  ['system', 'Match phone', 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 3v18M12 3a9 9 0 0 1 0 18z'],
]

const REMINDER_CHOICES: [BackupReminder, string][] = [
  ['daily', 'Daily'],
  ['weekly', 'Weekly'],
  ['monthly', 'Monthly'],
  ['quarterly', 'Quarterly'],
  ['off', 'Off'],
]

function Row({ title, detail, onClick, children }: { title: string; detail: string; onClick: () => void; children?: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="flex min-h-[60px] items-center gap-3 border-b border-line py-3 text-left last:border-b-0">
      <span className="flex flex-1 flex-col gap-1.5">
        <b>{title}</b>
        {children}
        <span className="text-sm text-ink-soft">{detail}</span>
      </span>
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="text-ink-soft">
        <path d="M9 5l7 7-7 7" />
      </svg>
    </button>
  )
}

export function Settings({ data, today, currentKey, onEditMonth, onEditSplit, onEditBills, onBackedUp, onReminderChange, onAppearanceChange, onRestore, onStartOver, onTab }: Props) {
  const fileInput = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [confirmingReset, setConfirmingReset] = useState(false)
  const [toast, setToast] = useState<{ message: string | null; id: number }>({ message: null, id: 0 })
  const hideToast = useCallback(() => setToast((t) => ({ ...t, message: null })), [])
  const { split, leftoverRule } = data.settings
  const appearance = data.settings.appearance ?? 'system'
  const [installing, setInstalling] = useState(false)
  const install = useInstall()
  // Re-read when the phone switches, so "It's dark right now" stays true.
  const [phoneDark, setPhoneDark] = useState(phoneIsDark)
  useEffect(() => onPhoneThemeChange(() => setPhoneDark(phoneIsDark())), [])
  const billsTotal = data.recurring.reduce((sum, r) => sum + r.amount, 0)
  const month = monthName(currentKey)
  const current = data.months[currentKey]
  const planned = isPlanned(current) && !current.closedAt

  function saveCopy() {
    downloadCopy(data, today)
    onBackedUp()
    setMessage('Copy saved. Keep it somewhere safe, like iCloud Drive or Google Drive.')
  }

  async function restore(file: File) {
    try {
      onRestore(importBackup(await file.text()))
      setMessage('Your copy has been restored.')
    } catch (e) {
      setMessage(e instanceof Error && e.message ? e.message : "That file couldn't be read as a Sortwell backup.")
    }
  }

  return (
    <Screen>
      <h1 className="pt-1.5 font-serif text-[28px] leading-[1.15] font-medium">Settings</h1>

      <Card className="flex flex-col px-[18px]">
        <Row
          title={planned ? `${month}'s income and split` : `Plan ${month}`}
          detail={
            planned
              ? `${formatCents(current.income)} take-home · ${current.split.needs}/${current.split.future}/${current.split.wants}`
              : 'Enter what you take home, and Sortwell splits it into targets'
          }
          onClick={onEditMonth}
        />
      </Card>

      <Card className="flex flex-col px-[18px]">
        <Row
          title="Your usual split"
          detail={`${split.needs}/${split.future}/${split.wants} · leftover usually to ${leftoverRule === 'wants' ? 'you' : 'savings'}`}
          onClick={onEditSplit}
        >
          <SplitBar split={split} height={8} className="w-32" />
        </Row>
        <Row
          title="Monthly bills"
          detail={`${data.recurring.length} ${data.recurring.length === 1 ? 'bill' : 'bills'} · ${formatCents(billsTotal)} a month`}
          onClick={onEditBills}
        />
      </Card>

      {shouldOffer(install.platform, install.installed, install.canPrompt) && (
        <Card className="flex flex-col px-[18px]">
          <Row title="Add to home screen" detail="Open Sortwell like an app, full screen, one tap away" onClick={() => setInstalling(true)} />
        </Card>
      )}
      {installing && <InstallSheet hasData={data.settings.setupDone} onClose={() => setInstalling(false)} />}

      <Card className="flex flex-col gap-3 p-[18px]">
        <fieldset className="flex flex-col gap-2">
          <legend className="float-left mb-2 w-full font-semibold">Appearance</legend>
          <div className="grid grid-cols-2 gap-2">
            {APPEARANCE_CHOICES.map(([value, label, d]) => {
              const on = appearance === value
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={on}
                  onClick={() => onAppearanceChange(value)}
                  className={`flex h-11 items-center justify-center gap-2 rounded-xl border px-3 text-[15px] font-semibold whitespace-nowrap ${value === 'system' ? 'col-span-2' : ''} ${on ? 'border-ink bg-ink text-card' : 'border-line bg-card text-ink'}`}
                >
                  {icon(d)}
                  {label}
                </button>
              )
            })}
          </div>
          <p className="text-sm text-ink-soft">{appearanceSentence(appearance, phoneDark)}</p>
        </fieldset>
      </Card>

      <Card className="flex flex-col gap-3 p-[18px]">
        <Eyebrow>Your data</Eyebrow>
        <p className="text-sm leading-normal text-ink-soft">
          Everything stays on this phone. Save a copy now and then, so you don't lose it if you change phones or clear your browser.
        </p>
        <p className="text-sm">
          Last copy: <b>{backupAge(data.lastBackupAt, today)}</b>
        </p>
        <button type="button" onClick={saveCopy} className="h-12 rounded-xl border border-ink bg-card text-[15px] font-semibold">
          Save a copy
        </button>
        <TextButton onClick={() => fileInput.current?.click()}>Restore from a copy</TextButton>
        <fieldset className="flex flex-col gap-2 border-t border-line pt-3">
          <legend className="float-left mb-2 w-full text-sm font-semibold">Remind me to save a copy</legend>
          <div className="flex flex-wrap gap-2">
            {REMINDER_CHOICES.map(([value, label]) => {
              const on = (data.settings.backupReminder ?? 'monthly') === value
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={on}
                  onClick={() => {
                    if (!on) onReminderChange(value)
                    setToast({ message: reminderSentence(value), id: Date.now() })
                  }}
                  className={`h-10 grow basis-[calc(33%-8px)] rounded-xl border px-3 text-[15px] font-semibold ${on ? 'border-ink bg-ink text-card' : 'border-line bg-card text-ink'}`}
                >
                  {label}
                </button>
              )
            })}
          </div>
        </fieldset>
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (file) void restore(file)
            e.target.value = ''
          }}
        />
        {message && (
          <p role="status" className="text-sm">
            {message}
          </p>
        )}
      </Card>

      <div className="flex flex-col items-center gap-2">
        {confirmingReset ? (
          <Card className="flex w-full flex-col gap-3 p-[18px]">
            <p className="leading-normal">
              <b>Delete everything on this phone?</b> Your months, bills and settings will be gone. This can't be undone unless you saved a copy.
            </p>
            <div className="flex gap-2">
              <button type="button" onClick={onStartOver} className="h-11 flex-1 rounded-xl bg-ink text-[15px] font-semibold text-card">
                Delete everything
              </button>
              <button type="button" onClick={() => setConfirmingReset(false)} className="h-11 px-4 text-[15px] font-medium text-ink-soft">
                Keep my data
              </button>
            </div>
          </Card>
        ) : (
          <TextButton quiet onClick={() => setConfirmingReset(true)}>
            Start over
          </TextButton>
        )}
      </div>

      <div className="flex-1" />
      <Toast message={toast.message} id={toast.id} onDone={hideToast} />
      <Tabs current="settings" onChange={onTab} />
    </Screen>
  )
}
