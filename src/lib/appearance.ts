/**
 * Light, dark, or whatever the phone is set to. The choice is saved with the
 * rest of your settings; the colours themselves live in src/index.css.
 */
export type Appearance = 'light' | 'dark' | 'system'

/** The paper colour behind each theme, for the phone's status bar. Matches --color-paper. */
export const PAPER = { light: '#F6F1E7', dark: '#1B1714' } as const

/** Which look to actually show, given the choice and whether the phone is in dark mode. */
export function resolveTheme(appearance: Appearance | undefined, phoneIsDark: boolean): 'light' | 'dark' {
  if (appearance === 'light' || appearance === 'dark') return appearance
  return phoneIsDark ? 'dark' : 'light'
}

/** The line under the Appearance buttons. */
export function appearanceSentence(appearance: Appearance, phoneIsDark: boolean): string {
  if (appearance === 'light') return 'Always light, whatever your phone is set to.'
  if (appearance === 'dark') return 'Always dark, whatever your phone is set to.'
  return `Follows your phone. It's ${phoneIsDark ? 'dark' : 'light'} right now.`
}

const darkQuery = () => (typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)') : null)

export function phoneIsDark(): boolean {
  return darkQuery()?.matches ?? false
}

/**
 * Puts the look to show on <html data-theme="light|dark">, which the CSS reads, and
 * tints the status bar to match. index.html does the same before the app loads, so there's no flash.
 */
export function applyAppearance(appearance: Appearance | undefined): void {
  const theme = resolveTheme(appearance, phoneIsDark())
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', PAPER[theme])
}

/** Calls back whenever the phone switches between light and dark. Returns a function that stops listening. */
export function onPhoneThemeChange(callback: () => void): () => void {
  const query = darkQuery()
  query?.addEventListener('change', callback)
  return () => query?.removeEventListener('change', callback)
}
