import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, Phone } from 'lucide-react'
import { siteData } from '../data/siteData'
import { useLanguage } from '../i18n/languageContext'

const navArabic: Record<string, string> = {
  About: 'من نحن',
  Business: 'أعمالنا',
  Brands: 'علاماتنا',
  Legacy: 'إرثنا',
  Contact: 'اتصل بنا',
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const { lang, setLang } = useLanguage()
  const isArabic = lang === 'ar'

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40)
    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // The journey now uses the reference's white product-film stage, so the
  // navigation must stay readable in dark ink while the scroll story is active.
  const onDark = false
  const navBg = onDark || !scrolled
    ? 'bg-transparent'
    : 'bg-[#FAF8F5]/95 backdrop-blur-md shadow-sm'

  const label = (value: string) => (isArabic ? navArabic[value] ?? value : value)

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] as const }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${navBg}`}
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex items-center justify-between gap-5 h-20">
            {/* Official Binzagr logo: colour on ivory, white on the dark journey */}
            <a href="#" className="flex items-center group flex-shrink-0">
              <img
                src={siteData.logo.main}
                alt="Binzagr Company"
                className="h-12 w-auto object-contain transition-all duration-500"
                style={{ filter: onDark ? 'brightness(0) invert(1)' : 'none' }}
              />
            </a>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-7">
              {siteData.nav.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className={`text-sm font-medium transition-colors duration-200 ${
                    onDark ? 'hover:text-[#C59B27]' : 'hover:text-[#B90E27]'
                  }`}
                  style={{
                    color: onDark ? 'rgba(255,255,255,0.88)' : 'var(--color-dark)',
                    letterSpacing: '0.03em',
                  }}
                >
                  {label(item.label)}
                </a>
              ))}
            </nav>

            {/* Language switch + CTA */}
            <div className="hidden md:flex items-center gap-4">
              <div
                className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em]"
                style={{ color: onDark ? 'rgba(255,255,255,0.72)' : 'var(--color-mid)' }}
              >
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  aria-pressed={lang === 'en'}
                  className="px-1 py-1 transition-opacity"
                  style={{ opacity: lang === 'en' ? 1 : 0.4 }}
                >
                  EN
                </button>
                <span aria-hidden="true" style={{ opacity: 0.25 }}>/</span>
                <button
                  type="button"
                  onClick={() => setLang('ar')}
                  aria-pressed={lang === 'ar'}
                  className="px-1 py-1 transition-opacity"
                  style={{ opacity: lang === 'ar' ? 1 : 0.4 }}
                >
                  ع
                </button>
              </div>

              <a
                href={`tel:${siteData.company.phone}`}
                className="flex items-center gap-2 text-sm transition-colors duration-300"
                style={{ color: onDark ? 'rgba(255,255,255,0.72)' : 'var(--color-mid)' }}
              >
                <Phone size={14} />
                <span dir="ltr">+966 12 216 8000</span>
              </a>

              <a href="#contact" className="btn-primary text-xs py-3 px-5">
                {isArabic ? 'تواصل معنا' : 'Get In Touch'}
              </a>
            </div>

            {/* Mobile toggle */}
            <button
              className="md:hidden p-2 transition-colors duration-300"
              style={{ color: onDark ? '#FFFFFF' : 'var(--color-dark)' }}
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </motion.header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 pt-20 overflow-y-auto"
            style={{ backgroundColor: 'var(--color-ivory)' }}
          >
            <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col gap-6">
              {siteData.nav.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="headline-md border-b pb-4"
                  style={{
                    borderColor: 'rgba(0,0,0,0.08)',
                    color: 'var(--color-dark)',
                    fontFamily: 'var(--font-headline)',
                  }}
                >
                  {label(item.label)}
                </a>
              ))}

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  aria-pressed={lang === 'en'}
                  className="px-3 py-2 border text-xs font-semibold tracking-[0.14em]"
                  style={{
                    borderColor: lang === 'en' ? 'var(--color-crimson)' : 'rgba(0,0,0,0.12)',
                    color: lang === 'en' ? 'var(--color-crimson)' : 'var(--color-mid)',
                  }}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setLang('ar')}
                  aria-pressed={lang === 'ar'}
                  className="px-3 py-2 border text-xs font-semibold tracking-[0.14em]"
                  style={{
                    borderColor: lang === 'ar' ? 'var(--color-crimson)' : 'rgba(0,0,0,0.12)',
                    color: lang === 'ar' ? 'var(--color-crimson)' : 'var(--color-mid)',
                  }}
                >
                  العربية
                </button>
              </div>

              <a
                href="#contact"
                className="btn-primary w-fit mt-2"
                onClick={() => setMobileOpen(false)}
              >
                {isArabic ? 'تواصل معنا' : 'Get In Touch'}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
