import { useState, type ReactNode } from 'react'
import { iosBrowser, promptInstall, useInstall, type Platform } from '../lib/install'
import { Sheet } from './Sheet'
import { PrimaryButton, TextButton } from './ui'

interface Props {
  /** True once there are numbers worth keeping, which changes the iPhone advice. */
  hasData: boolean
  onClose: () => void
}

const ICONS = {
  dots: 'M5 12h.01M12 12h.01M19 12h.01',
  vdots: 'M12 5h.01M12 12h.01M12 19h.01',
  share: 'M12 3v12M8 7l4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7',
  add: 'M12 8v8M8 12h8M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z',
}

/** A small picture of the button to look for, sitting inside the sentence. */
function Key({ icon, bold = false }: { icon: keyof typeof ICONS; bold?: boolean }) {
  return (
    <span aria-hidden="true" className="mx-0.5 inline-flex h-6 w-7 items-center justify-center rounded-lg border border-line bg-card align-[-6px]">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={bold ? 3 : 1.9} strokeLinecap="round" strokeLinejoin="round">
        <path d={ICONS[icon]} />
      </svg>
    </span>
  )
}

function Steps({ children }: { children: ReactNode[] }) {
  return (
    <ol className="flex flex-col gap-3.5">
      {children.map((step, i) => (
        <li key={i} className="flex items-start gap-3 leading-normal">
          <span className="flex size-6 flex-none items-center justify-center rounded-full bg-ink text-[13px] font-bold text-card">{i + 1}</span>
          <span>{step}</span>
        </li>
      ))}
    </ol>
  )
}

/**
 * How to put Sortwell on the home screen. It opens on the steps for the phone
 * it's on, with a switch in case it guessed wrong.
 */
export function InstallSheet({ hasData, onClose }: Props) {
  const { platform, canPrompt } = useInstall()
  const [tab, setTab] = useState<Exclude<Platform, 'other'>>(platform === 'android' ? 'android' : 'ios')
  const safari = typeof navigator === 'undefined' || iosBrowser(navigator.userAgent) === 'safari'

  return (
    <Sheet title="Add to home screen" onClose={onClose}>
      <div role="group" aria-label="Which phone" className="flex gap-1 rounded-xl bg-paper-deep p-1">
        {(['ios', 'android'] as const).map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={tab === t}
            onClick={() => setTab(t)}
            className={`h-10 flex-1 rounded-[10px] text-[15px] font-semibold ${tab === t ? 'bg-card text-ink shadow-[var(--shadow-card)]' : 'text-ink-soft'}`}
          >
            {t === 'ios' ? 'iPhone' : 'Android'}
          </button>
        ))}
      </div>

      {tab === 'ios' ? (
        <>
          <Steps>
            {[
              safari ? (
                <>
                  In Safari, tap <Key icon="dots" bold /> next to the address bar, then <b>Share</b> <Key icon="share" />
                </>
              ) : (
                <>
                  Tap <b>Share</b> <Key icon="share" /> in the address bar
                </>
              ),
              <>
                Scroll down and tap <b>Add to Home Screen</b> <Key icon="add" />
              </>,
              <>
                Leave <b>Open as Web App</b> on, then tap <b>Add</b>
              </>,
            ]}
          </Steps>
          <p className="rounded-xl bg-paper-deep px-3.5 py-3 text-sm leading-normal">
            {hasData ? (
              <>
                <b>Bring your numbers with you.</b> Your iPhone keeps the home screen app separate from the browser. Save a copy in Settings first, then open the new icon and restore it.
              </>
            ) : (
              <>
                <b>Best done before you start.</b> Your iPhone keeps the home screen app separate from the browser, so numbers typed here won't follow you there.
              </>
            )}
          </p>
          <PrimaryButton onClick={onClose}>Got it</PrimaryButton>
        </>
      ) : (
        <>
          <p className="leading-normal text-ink-soft">It opens full screen like any app, and everything you've entered comes with it.</p>
          {canPrompt && (
            <>
              <PrimaryButton
                onClick={async () => {
                  if (await promptInstall()) onClose()
                }}
              >
                Install Sortwell
              </PrimaryButton>
              <p className="text-center text-sm text-ink-soft">Or do it by hand:</p>
            </>
          )}
          <Steps>
            {[
              <>
                In Chrome, tap <Key icon="vdots" bold /> at the top right
              </>,
              <>
                Tap <b>Add to home screen</b>, then <b>Install</b>
              </>,
            ]}
          </Steps>
          {canPrompt ? <TextButton onClick={onClose}>Not now</TextButton> : <PrimaryButton onClick={onClose}>Got it</PrimaryButton>}
        </>
      )}
    </Sheet>
  )
}
