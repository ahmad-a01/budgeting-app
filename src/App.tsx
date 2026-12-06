import { useEffect, useState } from 'react'
import type { RecurringItem } from './lib/budget'
import { newId } from './lib/id'
import { requestPersistence } from './lib/storage'
import { SetupBills } from './screens/SetupBills'
import { SetupDone } from './screens/SetupDone'
import { SetupSplit } from './screens/SetupSplit'
import { Welcome } from './screens/Welcome'
import { useTally } from './state/useTally'

type ScreenName = 'welcome' | 'split' | 'bills' | 'home'

const starterBills = (): RecurringItem[] => [
  { id: newId(), name: 'Rent', kind: 'bill', amount: 0, varies: false },
  { id: newId(), name: 'Electricity', kind: 'bill', amount: 0, varies: true },
  { id: newId(), name: 'Internet', kind: 'bill', amount: 0, varies: false },
]

export default function App() {
  const { data, update, replace } = useTally()
  const [screen, setScreen] = useState<ScreenName>(data.settings.setupDone ? 'home' : 'welcome')

  useEffect(() => {
    void requestPersistence()
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [screen])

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
      return <SetupDone split={data.settings.split} items={data.recurring} onEdit={() => setScreen('split')} />
  }
}
