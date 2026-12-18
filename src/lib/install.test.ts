import { describe, expect, it } from 'vitest'
import { detectPlatform, iosBrowser, shouldOffer } from './install'

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1'
const IPHONE_CHROME = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/143.0 Mobile/15E148 Safari/604.1'
const IPAD = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15'
const ANDROID = 'Mozilla/5.0 (Linux; Android 16; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0 Mobile Safari/537.36'

describe('detectPlatform', () => {
  it('knows iPhones, iPads and Android phones', () => {
    expect(detectPlatform(IPHONE)).toBe('ios')
    expect(detectPlatform(IPAD, 5)).toBe('ios')
    expect(detectPlatform(ANDROID)).toBe('android')
  })
  it('treats a Mac without a touch screen as a computer', () => {
    expect(detectPlatform(IPAD, 0)).toBe('other')
  })
})

describe('iosBrowser', () => {
  it('tells Safari apart from Chrome on iPhone', () => {
    expect(iosBrowser(IPHONE)).toBe('safari')
    expect(iosBrowser(IPHONE_CHROME)).toBe('other')
  })
})

describe('shouldOffer', () => {
  it('never offers once installed', () => {
    expect(shouldOffer('ios', true, false)).toBe(false)
    expect(shouldOffer('android', true, true)).toBe(false)
  })
  it('offers on phones, and on computers only when the browser can install', () => {
    expect(shouldOffer('ios', false, false)).toBe(true)
    expect(shouldOffer('other', false, false)).toBe(false)
    expect(shouldOffer('other', false, true)).toBe(true)
  })
})
