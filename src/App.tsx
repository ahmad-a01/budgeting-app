import { useEffect, useState } from 'react'
import type { RecurringItem } from './lib/budget'
import { newId } from './lib/id'
import { checkInMonth, draftMonth, lastClosedBefore, withCurrentBills } from './lib/month'
import { requestPersistence } from './lib/storage'
import { SetupBills } from './screens/SetupBills'
import { CheckIn } from './screens/CheckIn'
import { Home } from './screens/Home'
import { SetupSplit } from './screens/SetupSplit'
import { Welcome } from './screens/Welcome'
import { useTally } from './state/useTally'

type ScreenName = 'welcome' | 'split' | 'bills' | 'home' | 'checkin'

const starterBills = (): RecurringItem[] => [
  { id: newId(), name: 'Rent', kind: 'bill', amount: 0, varies: false },
  { id: newId(), name: 'Electricity', kind: 'bill', amount: 0, varies: true },
  { id: newId(), name: 'Internet', kind: 'bill', amount: 0, varies: false },
]

export default function App() {
  const { data, update, replace } = useTally()
  const [today] = useState(() => new Date())
  const [screen, setScreen] = useState<ScreenName>(data.settings.setupDone ? 'home' : 'welcome')

  useEffect(() => {
    void requestPersistence()
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [screen])

  const checkInKey = checkInMonth(data, today)
  const draft = data.months[checkInKey]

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
    case 'home':
      return (
        <Home
          split={data.settings.split}
          leftoverRule={data.settings.leftoverRule}
          checkInKey={checkInKey}
          draft={draft}
          onCheckIn={() => {
            update((d) => ({
              ...d,
              months: { ...d.months, [checkInKey]: withCurrentBills(draftMonth(d, checkInKey), d.recurring) },
            }))
            setScreen('checkin')
          }}
          onEditSetup={() => setScreen('split')}
        />
      )
    case 'checkin': {
      const entry = draft ?? draftMonth(data, checkInKey)
      return (
        <CheckIn
          entry={entry}
          recurring={data.recurring}
          last={lastClosedBefore(data, checkInKey)}
          onChange={(next) => update((d) => ({ ...d, months: { ...d.months, [next.month]: next } }))}
          onExit={() => setScreen('home')}
          onFinish={() => setScreen('home')}
        />
      )
    }
  }
}
