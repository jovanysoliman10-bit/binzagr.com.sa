import { createContext, useContext } from 'react'

export type Lang = 'en' | 'ar'

export type LanguageContextValue = {
  lang: Lang
  dir: 'ltr' | 'rtl'
  isRTL: boolean
  setLang: (lang: Lang) => void
  toggleLang: () => void
}

export const LanguageContext = createContext<LanguageContextValue | null>(null)

export function useLanguage() {
  const value = useContext(LanguageContext)
  if (!value) {
    throw new Error('useLanguage must be used inside LanguageProvider')
  }
  return value
}
