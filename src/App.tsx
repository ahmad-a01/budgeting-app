import { useEffect, useState, type ReactNode } from 'react'
import type { Bucket, LeftoverRule, MonthEntry, RecurringItem, Split } from './lib/budget'
import { LogSpendSheet } from './components/LogSpendSheet'
import { CoverSheet } from './components/CoverSheet'
import { addCover, addSpend, billForSpend, dayKey, recommendBucket, leftFor, payBill, quickLabels, removeSpend, setBill, updateSpend } from './lib/spends'
import { BucketDetail } from './screens/BucketDetail'
import { CloseFromLogs } from './screens/CloseFromLogs'
import { applyAppearance, onPhoneThemeChange } from './lib/appearance'
import { backupAge, downloadCopy, needsBackupReminder } from './lib/backup'
import { newId } from './lib/id'
import { closedMonths } from './lib/history'
import { draftMonth, followBillChanges, isPlanned, lastClosedBefore, monthKey, monthName, monthToClose, withCurrentBills } from './lib/month'
import type { TallyData } from './lib/storage'
import { emptyData, requestPersistence } from './lib/storage'
import { SetupBills } from './screens/SetupBills'
import { CheckIn } from './screens/CheckIn'
import { Closed } from './screens/Closed'
import { RoughCheckIn } from './screens/RoughCheckIn'
import { needsRoughCheckIn } from './lib/rough'
import { Dashboard } from './screens/Dashboard'
import { History } from './screens/History'
import { Home } from './screens/Home'
import { Intro } from './screens/Intro'
import { PlanMonth } from './screens/PlanMonth'
import { Review, type CheckInStep } from './screens/Review'
import { Settings } from './screens/Settings'
import { SetupSplit } from './screens/SetupSplit'
import { SuggestSplit, type NeedsAmounts } from './screens/SuggestSplit'
import { Welcome } from './screens/Welcome'
import { useTally } from './state/useTally'
import type { Tab } from './components/Tabs'

type ScreenName = 'bucket' | 'closeLogs' | 'welcome' | 'intro' | 'suggest' | 'split' | 'plan' | 'monthSplit' | 'bills' | 'home' | 'history' | 'settings' | 'checkin' | 'review' | 'closed'

const starterBills = (): RecurringItem[] => [
  { id: newId(), name: 'Rent', kind: 'bill', amount: 0, varies: false },
  { id: newId(), name: 'Electricity', kind: 'bill', amount: 0, varies: true },
  { id: newId(), name: 'Internet', kind: 'bill', amount: 0, varies: false },
]

const NAMED_NEEDS = ['rent', 'electricity', 'internet'] as const

/** Starting amounts for "Help me choose", from bills already set up and last month's card. */
function needsFromBills(recurring: RecurringItem[], last?: MonthEntry): NeedsAmounts {
  const find = (name: string) => recurring.find((r) => r.name.trim().toLowerCase() === name)
  // Subscriptions are wants, so they don't count toward what needs cost.
  const other = recurring.filter((r) => r.kind === 'bill' && !NAMED_NEEDS.some((n) => find(n) === r)).reduce((sum, r) => sum + r.amount, 0)
  return {
    rent: find('rent')?.amount ?? 0,
    electricity: find('electricity')?.amount ?? 0,
    internet: find('internet')?.amount ?? 0,
    other,
    card: last ? last.creditCard - Math.min(last.creditCardWants, last.creditCard) : 0,
  }
}

/**
 * Save what was typed in "Help me choose" as bills, so the month is pre-filled:
 * rent, electricity and internet update (or are added). "Other needs" is only a
 * rough total for the suggestion. It isn't saved as a bill, because the bills
 * screen asks you to list those one by one.
 */
function billsFromNeeds(recurring: RecurringItem[], needs: NeedsAmounts): RecurringItem[] {
  const items = [...recurring]
  const labels = { rent: 'Rent', electricity: 'Electricity', internet: 'Internet' }
  for (const key of NAMED_NEEDS) {
    const i = items.findIndex((r) => r.name.trim().toLowerCase() === key)
    if (i >= 0) items[i] = { ...items[i], amount: needs[key] }
    else if (needs[key] > 0) items.push({ id: newId(), name: labels[key], kind: 'bill', amount: needs[key], varies: key === 'electricity' })
  }
  return items
}

/**
 * Save new bills, and keep this month's set-aside amounts in step with them.
 * Only an open month being logged follows; closed months keep what they had.
 */
function withRecurring(d: TallyData, key: string, recurring: RecurringItem[]): TallyData {
  const month = d.months[key]
  const follows = month && !month.closedAt && month.tracking === 'logs'
  return { ...d, recurring, months: follows ? { ...d.months, [key]: followBillChanges(month, d.recurring, recurring) } : d.months }
}

export default function App() {
  const { data, update, replace } = useTally()
  const [today] = useState(() => new Date())
  const [screen, setScreen] = useState<ScreenName>(data.settings.setupDone ? 'home' : 'welcome')
  /** Which check-in step to open, and whether it was opened from the review screen to edit one section. */
  const [checkInStart, setCheckInStart] = useState<CheckInStep>('income')
  const [fromReview, setFromReview] = useState(false)
  /** A past, closed month opened from History to look at or fix. Null means this month's check-in. */
  const [pastMonth, setPastMonth] = useState<string | null>(null)
  /** The month just closed, for the "closed" screen. */
  const [closedKey, setClosedKey] = useState<string | null>(null)
  /** True when the split or bills screen was opened from Settings, so it saves and returns there. */
  const [fromSettings, setFromSettings] = useState(false)
  /** True while the plan screen is part of first-time setup. */
  const [onboarding, setOnboarding] = useState(false)
  /** Which split screen "Help me choose" was opened from, to return to it. */
  const [suggestFor, setSuggestFor] = useState<'split' | 'monthSplit'>('split')
  /** The rough "other needs" total from "Help me choose", shown on the bills screen as a reminder to list them. */
  const [otherGuess, setOtherGuess] = useState(0)

  /** "Log a spend" is open, optionally starting on one bucket. */
  const [logging, setLogging] = useState<{ bucket?: Bucket } | null>(null)
  /** A bucket that went over, being offered a cover. */
  const [covering, setCovering] = useState<Bucket | null>(null)
  /** The bucket opened from home. */
  const [openBucket, setOpenBucket] = useState<Bucket>('needs')

  useEffect(() => {
    void requestPersistence()
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [screen])

  // Light, dark, or follow the phone, including when the phone switches at sunset.
  const appearance = data.settings.appearance
  useEffect(() => {
    applyAppearance(appearance)
    return onPhoneThemeChange(() => applyAppearance(appearance))
  }, [appearance])

  const { key: checkInKey, due: checkInDue } = monthToClose(data, today)
  const draft = data.months[checkInKey]
  const closed = closedMonths(data.months)
  const currentKey = monthKey(today)
  const current = data.months[currentKey]

  /** Change the usual split. During first-time setup, this month follows it. */
  const setUsualSplit = (split: Split, leftoverRule: LeftoverRule) =>
    update((d) => {
      const settings = { ...d.settings, split, leftoverRule }
      const month = d.months[currentKey]
      if (fromSettings || !month || month.plannedAt) return { ...d, settings }
      return { ...d, settings, months: { ...d.months, [currentKey]: { ...month, split, leftoverTo: leftoverRule } } }
    })
  const setMonthSplit = (split: Split) =>
    update((d) => ({ ...d, months: { ...d.months, [currentKey]: { ...d.months[currentKey], split } } }))
  /** Income to base a suggestion on: this month's, or the last closed month's. */
  const knownIncome = current?.income || lastClosedBefore(data, currentKey)?.income || 0
  const openSuggest = (from: 'split' | 'monthSplit') => {
    setSuggestFor(from)
    setScreen('suggest')
  }

  /** Open the start-of-month plan for this month, creating the month if needed. */
  const openPlan = (asOnboarding = false) => {
    update((d) => {
      const entry = draftMonth(d, currentKey)
      // During first-time setup, the month follows whatever split was just chosen.
      const split = asOnboarding && !isPlanned(entry) ? { ...d.settings.split } : entry.split
      return { ...d, months: { ...d.months, [currentKey]: { ...entry, split } } }
    })
    setOnboarding(asOnboarding)
    setScreen('plan')
  }
  const goTab = (tab: Tab) => {
    setPastMonth(null)
    setFromSettings(false)
    setScreen(tab)
  }

  /** Change this month's entry. */
  const changeCurrent = (change: (entry: MonthEntry) => MonthEntry) =>
    update((d) => ({ ...d, months: { ...d.months, [currentKey]: change(d.months[currentKey]) } }))
  /** After a change, if a spending bucket went over, offer to cover it. Savings can't go over: putting away more is good. */
  const offerCover = (entry: MonthEntry, bucket: Bucket) => {
    if (bucket !== 'future' && leftFor(entry)[bucket].left < 0) setCovering(bucket)
  }

  const sheet: ReactNode =
    logging && current ? (
      <LogSpendSheet
        entry={current}
        labels={quickLabels(data, 4, logging.bucket)}
        recommend={(label) => recommendBucket(data, label)}
        bucket={logging.bucket}
        today={dayKey(today)}
        onClose={() => setLogging(null)}
        onLog={(spend) => {
          // Logging a bill by its name pays the set-aside bill, so it isn't counted twice.
          const bill = billForSpend(current, data.recurring, spend)
          const next = bill ? payBill(current, bill, spend.amount, spend.day) : addSpend(current, spend)
          changeCurrent(() => next)
          setLogging(null)
          offerCover(next, spend.bucket)
        }}
      />
    ) : covering && current ? (
      <CoverSheet
        entry={current}
        bucket={covering}
        onClose={() => setCovering(null)}
        onCover={(from, amount) => {
          changeCurrent((m) => addCover(m, from, covering, amount))
          setCovering(null)
        }}
      />
    ) : null
  const openLog = (bucket?: Bucket) => setLogging({ bucket })
  const showBucket = (bucket: Bucket) => {
    setOpenBucket(bucket)
    setScreen('bucket')
  }

  switch (screen) {
    case 'welcome':
      return (
        <Welcome
          onStart={() => {
            if (data.recurring.length === 0) update((d) => ({ ...d, recurring: starterBills() }))
            setScreen('intro')
          }}
          onRestore={(restored) => {
            replace(restored)
            setScreen(restored.settings.setupDone ? 'home' : 'intro')
          }}
        />
      )
    case 'intro':
      return <Intro onBack={() => setScreen('welcome')} onBegin={() => openPlan(true)} />
    case 'split':
      return (
        <SetupSplit
          split={data.settings.split}
          leftoverRule={data.settings.leftoverRule}
          income={fromSettings ? undefined : current?.income}
          onChange={setUsualSplit}
          onSuggest={knownIncome > 0 ? () => openSuggest('split') : undefined}
          fromSettings={fromSettings}
          onBack={() => (fromSettings ? setScreen('settings') : openPlan(true))}
          onNext={() => {
            if (fromSettings) return setScreen('settings')
            update((d) => ({
              ...d,
              months: { ...d.months, [currentKey]: { ...d.months[currentKey], plannedAt: new Date().toISOString() } },
            }))
            setScreen('bills')
          }}
        />
      )
    case 'plan': {
      if (!current) return null
      return (
        <PlanMonth
          entry={current}
          lastIncome={lastClosedBefore(data, currentKey)?.income}
          onChange={(next) => update((d) => ({ ...d, months: { ...d.months, [next.month]: next } }))}
          onChangeSplit={() => setScreen('monthSplit')}
          onboarding={onboarding}
          onBack={() => setScreen(onboarding ? 'intro' : fromSettings ? 'settings' : 'home')}
          onDone={() => {
            if (onboarding) return setScreen('split')
            const back = fromSettings ? 'settings' : 'home'
            update((d) => ({
              ...d,
              months: {
                ...d.months,
                [currentKey]: { ...d.months[currentKey], plannedAt: d.months[currentKey].plannedAt ?? new Date().toISOString() },
              },
            }))
            setScreen(back)
          }}
        />
      )
    }
    case 'monthSplit': {
      if (!current) return null
      return (
        <SetupSplit
          split={current.split}
          leftoverRule={current.leftoverTo}
          forMonth={monthName(currentKey)}
          onChange={setMonthSplit}
          onSuggest={current.income > 0 ? () => openSuggest('monthSplit') : undefined}
          onBack={() => setScreen('plan')}
          onNext={() => setScreen('plan')}
        />
      )
    }
    case 'suggest': {
      const income = suggestFor === 'monthSplit' || !fromSettings ? (current?.income ?? 0) : knownIncome
      return (
        <SuggestSplit
          income={income}
          initial={needsFromBills(data.recurring, lastClosedBefore(data, currentKey))}
          title={suggestFor === 'monthSplit' ? `Plan ${monthName(currentKey)}` : fromSettings ? 'Settings' : 'Setup'}
          onBack={() => setScreen(suggestFor)}
          onUse={(split, needs) => {
            if (suggestFor === 'monthSplit') setMonthSplit(split)
            else setUsualSplit(split, data.settings.leftoverRule)
            update((d) => withRecurring(d, currentKey, billsFromNeeds(d.recurring, needs)))
            setOtherGuess(needs.other)
            setScreen(suggestFor)
          }}
        />
      )
    }
    case 'bills':
      return (
        <SetupBills
          items={data.recurring}
          onChange={(recurring) => update((d) => withRecurring(d, currentKey, recurring))}
          fromSettings={fromSettings}
          otherGuess={fromSettings ? 0 : otherGuess}
          onBack={() => setScreen(fromSettings ? 'settings' : 'split')}
          onDone={() => {
            update((d) => ({ ...d, settings: { ...d.settings, setupDone: true } }))
            setScreen(fromSettings ? 'settings' : 'home')
          }}
        />
      )
    case 'home': {
      const startCheckIn = () => {
        update((d) => ({
          ...d,
          months: { ...d.months, [checkInKey]: withCurrentBills(draftMonth(d, checkInKey), d.recurring) },
        }))
        // A month logged as it went closes from its logs; older months use the line-item check-in.
        if (data.months[checkInKey]?.tracking === 'logs') return setScreen('closeLogs')
        setCheckInStart('income')
        setFromReview(false)
        setScreen('checkin')
      }
      if (closed.length > 0) {
        return (
          <>
            <Dashboard
              closed={closed}
              recurring={data.recurring}
              currentKey={currentKey}
              current={current}
              onPlan={() => openPlan()}
              checkInKey={checkInKey}
              checkInDue={checkInDue}
              onCheckIn={startCheckIn}
              backupDue={needsBackupReminder(data, today)}
              backupAge={backupAge(data.lastBackupAt, today)}
              onSaveCopy={() => {
                downloadCopy(data, today)
                update((d) => ({ ...d, lastBackupAt: new Date().toISOString(), backupLaterAt: null }))
              }}
              onBackupLater={() => update((d) => ({ ...d, backupLaterAt: new Date().toISOString() }))}
              onTab={goTab}
              onLog={() => openLog()}
              onOpenBucket={showBucket}
              today={today}
            />
            {sheet}
          </>
        )
      }
      return (
        <>
          <Home
            currentKey={currentKey}
            current={current}
            closeKey={checkInKey}
            closeDue={checkInDue}
            onPlan={() => openPlan()}
            onCheckIn={startCheckIn}
            onTab={goTab}
            onLog={() => openLog()}
            onOpenBucket={showBucket}
            today={today}
          />
          {sheet}
        </>
      )
    }
    case 'bucket': {
      if (!current) return null
      return (
        <>
          <BucketDetail
            entry={current}
            bucket={openBucket}
            recurring={data.recurring}
            onBack={() => setScreen('home')}
            onLog={openLog}
            onSaveSpend={(spend) => {
              const next = updateSpend(current, spend)
              changeCurrent(() => next)
              offerCover(next, spend.bucket)
            }}
            onCover={setCovering}
            onDeleteSpend={(id) => changeCurrent((m) => removeSpend(m, id))}
            onSetBill={(id, amount) => changeCurrent((m) => setBill(m, id, amount))}
            onPayBill={(item, amount) => {
              const next = payBill(current, item, amount, dayKey(today))
              changeCurrent(() => next)
              offerCover(next, 'needs')
            }}
          />
          {sheet}
        </>
      )
    }
    case 'history':
      return (
        <History
          closed={closed}
          onOpenMonth={(month) => {
            setPastMonth(month)
            setScreen(data.months[month]?.tracking === 'logs' ? 'closeLogs' : 'review')
          }}
          onTab={goTab}
        />
      )
    case 'settings':
      return (
        <Settings
          data={data}
          today={today}
          currentKey={currentKey}
          onEditMonth={() => {
            setFromSettings(true)
            openPlan()
          }}
          onEditSplit={() => {
            setFromSettings(true)
            setScreen('split')
          }}
          onEditBills={() => {
            setFromSettings(true)
            setScreen('bills')
          }}
          onBackedUp={() => update((d) => ({ ...d, lastBackupAt: new Date().toISOString(), backupLaterAt: null }))}
          onReminderChange={(backupReminder) => update((d) => ({ ...d, settings: { ...d.settings, backupReminder } }))}
          onAppearanceChange={(appearance) => update((d) => ({ ...d, settings: { ...d.settings, appearance } }))}
          onRestore={(restored) => {
            replace(restored)
            setScreen(restored.settings.setupDone ? 'settings' : 'welcome')
          }}
          onStartOver={() => {
            replace(emptyData())
            setFromSettings(false)
            setScreen('welcome')
          }}
          onTab={goTab}
        />
      )
    case 'checkin': {
      const entry = pastMonth ? data.months[pastMonth] : (draft ?? draftMonth(data, checkInKey))
      return (
        <CheckIn
          entry={entry}
          recurring={data.recurring}
          last={lastClosedBefore(data, entry.month)}
          onChange={(next) => update((d) => ({ ...d, months: { ...d.months, [next.month]: next } }))}
          startAt={checkInStart}
          fromReview={fromReview}
          onExit={() => setScreen('home')}
          onFinish={() => setScreen('review')}
        />
      )
    }
    case 'review': {
      const entry = pastMonth ? data.months[pastMonth] : (draft ?? draftMonth(data, checkInKey))
      return (
        <Review
          entry={entry}
          recurring={data.recurring}
          onChange={(next) => update((d) => ({ ...d, months: { ...d.months, [next.month]: next } }))}
          onEdit={(step) => {
            setCheckInStart(step)
            setFromReview(true)
            setScreen('checkin')
          }}
          alreadyClosed={pastMonth !== null}
          onBack={() => {
            if (pastMonth) return goTab('history')
            setCheckInStart('savings')
            setFromReview(false)
            setScreen('checkin')
          }}
          onClose={() => {
            if (pastMonth) return goTab('history')
            update((d) => ({
              ...d,
              months: { ...d.months, [entry.month]: { ...(d.months[entry.month] ?? entry), closedAt: new Date().toISOString() } },
            }))
            setClosedKey(entry.month)
            setScreen('closed')
          }}
        />
      )
    }
    case 'closeLogs': {
      const entry = pastMonth ? data.months[pastMonth] : (draft ?? draftMonth(data, checkInKey))
      const finish = () => {
        if (pastMonth) return goTab('history')
        update((d) => ({
          ...d,
          months: { ...d.months, [entry.month]: { ...(d.months[entry.month] ?? entry), closedAt: new Date().toISOString() } },
        }))
        setClosedKey(entry.month)
        setScreen('closed')
      }
      // Nothing logged: ask roughly how it went instead. (A month closed that way reopens the same way.)
      if (pastMonth ? !!entry.rough : needsRoughCheckIn(entry)) {
        return (
          <RoughCheckIn
            entry={entry}
            alreadyClosed={pastMonth !== null}
            onChange={(rough) => update((d) => ({ ...d, months: { ...d.months, [entry.month]: { ...d.months[entry.month], rough } } }))}
            onBack={() => (pastMonth ? goTab('history') : setScreen('home'))}
            onClose={(rough) => {
              if (pastMonth) return goTab('history')
              update((d) => ({
                ...d,
                months: { ...d.months, [entry.month]: { ...(d.months[entry.month] ?? entry), rough, closedAt: new Date().toISOString() } },
              }))
              setClosedKey(entry.month)
              setScreen('closed')
            }}
          />
        )
      }
      return (
        <CloseFromLogs
          entry={entry}
          recurring={data.recurring}
          onChange={(next) => update((d) => ({ ...d, months: { ...d.months, [next.month]: next } }))}
          alreadyClosed={pastMonth !== null}
          onBack={() => (pastMonth ? goTab('history') : setScreen('home'))}
          onClose={finish}
        />
      )
    }
    case 'closed': {
      const entry = closedKey ? data.months[closedKey] : undefined
      if (!entry) return null
      return (
        <Closed
          entry={entry}
          previous={closed.find((m) => m.month < entry.month)}
          reminder={data.settings.backupReminder}
          onReflect={(reflection) =>
            update((d) => ({ ...d, months: { ...d.months, [entry.month]: { ...d.months[entry.month], reflection } } }))
          }
          onSaveCopy={() => {
            downloadCopy(data, today)
            update((d) => ({ ...d, lastBackupAt: new Date().toISOString(), backupLaterAt: null }))
          }}
          onDone={() => {
            const text = data.months[entry.month]?.reflection?.trim()
            update((d) => ({ ...d, months: { ...d.months, [entry.month]: { ...d.months[entry.month], reflection: text || undefined } } }))
            setScreen('home')
          }}
        />
      )
    }
  }
}
