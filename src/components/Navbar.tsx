import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, Phone } from 'lucide-react'
import { siteData } from '../data/siteData'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navBg = scrolled
    ? 'bg-[#FAF8F5]/95 backdrop-blur-md shadow-sm'
    : 'bg-transparent'

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${navBg}`}
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <a href="#" className="flex items-center gap-3 group">
              <div
                className="w-10 h-10 flex items-center justify-center font-bold text-white text-lg"
                style={{ backgroundColor: 'var(--color-crimson)', fontFamily: 'var(--font-headline)' }}
              >
                B
              </div>
              <div>
                <div
                  className="text-lg font-semibold leading-tight transition-colors duration-300"
                  style={{ fontFamily: 'var(--font-headline)', color: scrolled ? 'var(--color-dark)' : '#FFFFFF' }}
                >
                  Binzagr
                </div>
                <div
                  className="text-xs tracking-widest uppercase transition-colors duration-300"
                  style={{ color: scrolled ? 'var(--color-mid)' : 'rgba(255,255,255,0.65)', letterSpacing: '0.15em' }}
                >
                  Company
                </div>
              </div>
            </a>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-8">
              {siteData.nav.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className={`text-sm font-medium transition-colors duration-200 ${
                    scrolled ? 'hover:text-[#B90E27]' : 'hover:text-[#C59B27]'
                  }`}
                  style={{ color: scrolled ? 'var(--color-dark)' : 'rgba(255,255,255,0.9)', letterSpacing: '0.03em' }}
                >
                  {item.label}
                </a>
              ))}
            </nav>

            {/* CTA */}
            <div className="hidden md:flex items-center gap-4">
              <a
                href={`tel:${siteData.company.phone}`}
                className="flex items-center gap-2 text-sm transition-colors duration-300"
                style={{ color: scrolled ? 'var(--color-mid)' : 'rgba(255,255,255,0.75)' }}
              >
                <Phone size={14} />
                <span>+966 12 216 8000</span>
              </a>
              <a href="#contact" className="btn-primary text-xs py-3 px-5">
                Get In Touch
              </a>
            </div>

            {/* Mobile toggle */}
            <button
              className="md:hidden p-2 transition-colors duration-300"
              style={{ color: scrolled ? 'var(--color-dark)' : '#FFFFFF' }}
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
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
            className="fixed inset-0 z-40 pt-20"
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
                  {item.label}
                </a>
              ))}
              <a href="#contact" className="btn-primary w-fit mt-4" onClick={() => setMobileOpen(false)}>
                Get In Touch
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
