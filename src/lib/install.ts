/**
 * Adding Sortwell to the home screen.
 *
 * iPhone: there's no button a web page can press for you, so Sortwell shows the
 * steps in Safari. Android: Chrome fires a "beforeinstallprompt" event that lets
 * Sortwell show its own Install button; when it hasn't fired, the steps are the backup.
 */
import { useSyncExternalStore } from 'react'

export type Platform = 'ios' | 'android' | 'other'

/** Which phone this is, from the browser's description of itself (the user agent). */
export function detectPlatform(userAgent: string, touchPoints = 0): Platform {
  if (/iPhone|iPad|iPod/i.test(userAgent)) return 'ios'
  // iPads ask for desktop sites, so they say "Macintosh", but a Mac has no touch screen.
  if (/Macintosh/i.test(userAgent) && touchPoints > 1) return 'ios'
  if (/Android/i.test(userAgent)) return 'android'
  return 'other'
}

/** Which browser on an iPhone. Only Safari's steps go through the "..." menu. */
export function iosBrowser(userAgent: string): 'safari' | 'other' {
  return /CriOS|FxiOS|EdgiOS|OPiOS/i.test(userAgent) ? 'other' : 'safari'
}

export function currentPlatform(): Platform {
  if (typeof navigator === 'undefined') return 'other'
  return detectPlatform(navigator.userAgent, navigator.maxTouchPoints)
}

/** True when Sortwell was opened from the home screen icon, not a browser tab. */
export function isInstalled(): boolean {
  if (typeof window === 'undefined') return false
  const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true
  return iosStandalone || matchMedia('(display-mode: standalone)').matches
}

/** Whether to offer "Add to home screen" at all: on a phone, or wherever the browser can install it, and not already installed. */
export function shouldOffer(platform: Platform, installed: boolean, canPrompt: boolean): boolean {
  if (installed) return false
  return platform !== 'other' || canPrompt
}

// Chrome's install event. It can fire before React has drawn anything, so it's
// caught here as soon as this file loads (main.tsx imports it first thing).
interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}
let deferred: InstallPromptEvent | null = null
let installedNow = false
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((l) => l())

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault() // Keep Chrome's own banner away; Sortwell offers it more quietly.
    deferred = e as InstallPromptEvent
    notify()
  })
  window.addEventListener('appinstalled', () => {
    deferred = null
    installedNow = true
    notify()
  })
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Live: whether the one-tap Install button can be shown, and whether Sortwell is (or just got) installed. */
export function useInstall() {
  const canPrompt = useSyncExternalStore(subscribe, () => deferred !== null, () => false)
  const installed = useSyncExternalStore(subscribe, () => installedNow || isInstalled(), () => false)
  return { canPrompt, installed, platform: currentPlatform() }
}

/** Opens Chrome's install dialog. Resolves true if they said yes. The event can only be used once. */
export async function promptInstall(): Promise<boolean> {
  const event = deferred
  if (!event) return false
  deferred = null
  notify()
  await event.prompt()
  const { outcome } = await event.userChoice
  return outcome === 'accepted'
}
