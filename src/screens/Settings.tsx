import { useCallback, useRef, useState, type ReactNode } from 'react'
import { SplitBar } from '../components/SplitBar'
import { Toast } from '../components/Toast'
import { Tabs, type Tab } from '../components/Tabs'
import { Card, Eyebrow, Screen, TextButton } from '../components/ui'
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
  onRestore: (data: TallyData) => void
  onStartOver: () => void
  onTab: (tab: Tab) => void
}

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

export function Settings({ data, today, currentKey, onEditMonth, onEditSplit, onEditBills, onBackedUp, onReminderChange, onRestore, onStartOver, onTab }: Props) {
  const fileInput = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [confirmingReset, setConfirmingReset] = useState(false)
  const [toast, setToast] = useState<{ message: string | null; id: number }>({ message: null, id: 0 })
  const hideToast = useCallback(() => setToast((t) => ({ ...t, message: null })), [])
  const { split, leftoverRule } = data.settings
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
