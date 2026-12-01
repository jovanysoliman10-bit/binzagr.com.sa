import { useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  LanguageContext,
  type Lang,
  type LanguageContextValue,
} from './languageContext'

function readStoredLang(): Lang {
  if (typeof window === 'undefined') return 'en'
  try {
    return window.localStorage.getItem('binzagr-lang') === 'ar' ? 'ar' : 'en'
  } catch {
    return 'en'
  }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(readStoredLang)

  useEffect(() => {
    const root = document.documentElement
    root.lang = lang
    root.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try {
      window.localStorage.setItem('binzagr-lang', lang)
    } catch {
      // storage can be unavailable in private mode
    }
  }, [lang])

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      dir: lang === 'ar' ? 'rtl' : 'ltr',
      isRTL: lang === 'ar',
      setLang,
      toggleLang: () => setLang((current) => (current === 'en' ? 'ar' : 'en')),
    }),
    [lang],
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}
