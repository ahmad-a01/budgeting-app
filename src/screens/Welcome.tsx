import { useRef, useState } from 'react'
import { SplitBar } from '../components/SplitBar'
import { PrimaryButton, Screen, TextButton } from '../components/ui'
import { DEFAULT_SPLIT } from '../lib/budget'
import { importBackup, type TallyData } from '../lib/storage'

export function Welcome({ onStart, onRestore }: { onStart: () => void; onRestore: (data: TallyData) => void }) {
  const fileInput = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)

  async function restore(file: File) {
    try {
      onRestore(importBackup(await file.text()))
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : "That file couldn't be read as a Tally backup.")
    }
  }

  return (
    <Screen>
      <header className="flex items-center gap-2.5 pt-2">
        <SplitBar split={DEFAULT_SPLIT} height={14} className="w-11" label="Tally" />
        <span className="font-serif text-2xl font-semibold">Tally</span>
      </header>

      <section className="flex flex-1 flex-col justify-center">
        <h1 className="font-serif text-[44px] leading-[1.1] font-medium">Know where every dollar should go.</h1>
      </section>

      <div className="flex flex-col items-center gap-2">
        <PrimaryButton onClick={onStart}>Get started</PrimaryButton>
        <TextButton onClick={() => fileInput.current?.click()}>I have a backup file</TextButton>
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
        {error && (
          <p role="alert" className="text-center text-sm text-ink">
            {error}
          </p>
        )}
      </div>
    </Screen>
  )
}
