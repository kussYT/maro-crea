import { Instrument_Serif, Manrope } from 'next/font/google'

export const displayFont = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-display-family',
  display: 'swap',
  adjustFontFallback: true,
})

export const textFont = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-text-family',
  display: 'swap',
})
