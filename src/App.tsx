import { useEffect, useState } from 'react'
import type { RecurringItem } from './lib/budget'
import { newId } from './lib/id'
import { closedMonths } from './lib/history'
import { checkInMonth, draftMonth, lastClosedBefore, monthKey, withCurrentBills } from './lib/month'
import { requestPersistence } from './lib/storage'
import { SetupBills } from './screens/SetupBills'
import { CheckIn } from './screens/CheckIn'
import { Closed } from './screens/Closed'
import { Dashboard } from './screens/Dashboard'
import { History } from './screens/History'
import { Home } from './screens/Home'
import { Review, type CheckInStep } from './screens/Review'
import { SetupSplit } from './screens/SetupSplit'
import { Welcome } from './screens/Welcome'
import { useTally } from './state/useTally'

type ScreenName = 'welcome' | 'split' | 'bills' | 'home' | 'history' | 'checkin' | 'review' | 'closed'

const starterBills = (): RecurringItem[] => [
  { id: newId(), name: 'Rent', kind: 'bill', amount: 0, varies: false },
  { id: newId(), name: 'Electricity', kind: 'bill', amount: 0, varies: true },
  { id: newId(), name: 'Internet', kind: 'bill', amount: 0, varies: false },
]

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

  useEffect(() => {
    void requestPersistence()
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [screen])

  const checkInKey = checkInMonth(data, today)
  const draft = data.months[checkInKey]
  const closed = closedMonths(data.months)
  const goTab = (tab: 'home' | 'history') => {
    setPastMonth(null)
    setScreen(tab)
  }

  switch (screen) {
    case 'welcome':
      return (
        <Welcome
          onStart={() => {
            if (data.recurring.length === 0) update((d) => ({ ...d, recurring: starterBills() }))
            setScreen('split')
          }}
          onRestore={(restored) => {
            replace(restored)
            setScreen(restored.settings.setupDone ? 'home' : 'split')
          }}
        />
      )
    case 'split':
      return (
        <SetupSplit
          split={data.settings.split}
          leftoverRule={data.settings.leftoverRule}
          onChange={(split, leftoverRule) => update((d) => ({ ...d, settings: { ...d.settings, split, leftoverRule } }))}
          onBack={() => setScreen(data.settings.setupDone ? 'home' : 'welcome')}
          onNext={() => setScreen('bills')}
        />
      )
    case 'bills':
      return (
        <SetupBills
          items={data.recurring}
          onChange={(recurring) => update((d) => ({ ...d, recurring }))}
          onBack={() => setScreen('split')}
          onDone={() => {
            update((d) => ({ ...d, settings: { ...d.settings, setupDone: true } }))
            setScreen('home')
          }}
        />
      )
    case 'home': {
      const startCheckIn = () => {
        update((d) => ({
          ...d,
          months: { ...d.months, [checkInKey]: withCurrentBills(draftMonth(d, checkInKey), d.recurring) },
        }))
        setCheckInStart('income')
        setFromReview(false)
        setScreen('checkin')
      }
      if (closed.length > 0) {
        return (
          <Dashboard
            closed={closed}
            recurring={data.recurring}
            plan={data.settings.split}
            leftoverRule={data.settings.leftoverRule}
            checkInKey={checkInKey}
            checkInDue={checkInKey < monthKey(today)}
            checkInStarted={!!draft && draft.income > 0}
            onCheckIn={startCheckIn}
            onMoveToSavings={(month, cents) =>
              update((d) => ({
                ...d,
                months: { ...d.months, [month]: { ...d.months[month], savings: d.months[month].savings + cents } },
              }))
            }
            onEditSetup={() => setScreen('split')}
            onTab={goTab}
          />
        )
      }
      return (
        <Home
          split={data.settings.split}
          leftoverRule={data.settings.leftoverRule}
          checkInKey={checkInKey}
          draft={draft}
          onCheckIn={startCheckIn}
          onEditSetup={() => setScreen('split')}
        />
      )
    }
    case 'history':
      return (
        <History
          closed={closed}
          plan={data.settings.split}
          leftoverRule={data.settings.leftoverRule}
          onOpenMonth={(month) => {
            setPastMonth(month)
            setScreen('review')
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
          plan={data.settings.split}
          leftoverRule={data.settings.leftoverRule}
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
              months: { ...d.months, [entry.month]: { ...entry, closedAt: new Date().toISOString() } },
            }))
            setClosedKey(entry.month)
            setScreen('closed')
          }}
        />
      )
    }
    case 'closed': {
      const entry = closedKey ? data.months[closedKey] : undefined
      if (!entry) return null
      return (
        <Closed
          entry={entry}
          plan={data.settings.split}
          leftoverRule={data.settings.leftoverRule}
          onDone={() => setScreen('home')}
        />
      )
    }
  }
}
