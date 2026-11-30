import { useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import { MapPin, Phone, Mail, Printer, ArrowUpRight, CheckCircle2 } from 'lucide-react'
import { siteData } from '../data/siteData'

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } },
}

export default function ContactFooter() {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  const [submitted, setSubmitted] = useState(false)

  return (
    <footer
      id="contact"
      ref={ref}
      style={{ backgroundColor: 'var(--color-dark)' }}
    >
      {/* Contact section */}
      <div className="py-28 lg:py-36">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 lg:gap-24">
            {/* Left */}
            <motion.div
              initial="hidden"
              animate={inView ? 'visible' : 'hidden'}
              variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
            >
              <motion.span
                variants={fadeUp}
                className="section-label"
                style={{ color: 'var(--color-gold)' }}
              >
                Contact Us
              </motion.span>
              <motion.div
                variants={fadeUp}
                className="w-12 h-0.5 mb-6"
                style={{ background: 'linear-gradient(90deg, var(--color-gold), transparent)' }}
              />
              <motion.h2 variants={fadeUp} className="headline-lg text-white mb-6">
                Let's Build Something{' '}
                <span style={{ color: 'var(--color-crimson)', fontStyle: 'italic' }}>Together</span>
              </motion.h2>
              <motion.p variants={fadeUp} className="text-base leading-relaxed mb-10" style={{ color: 'rgba(255,255,255,0.55)' }}>
                Whether you're a global brand looking for a trusted distribution partner, or a business
                seeking world-class products — Binzagr is ready to connect.
              </motion.p>

              {/* Contact details */}
              <motion.div variants={fadeUp} className="space-y-5">
                <div className="flex items-start gap-4">
                  <div
                    className="w-10 h-10 flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: 'rgba(197,155,39,0.15)' }}
                  >
                    <MapPin size={18} style={{ color: 'var(--color-gold)' }} />
                  </div>
                  <div>
                    <div className="text-xs font-semibold tracking-widest uppercase mb-1" style={{ color: 'var(--color-gold)' }}>
                      Address
                    </div>
                    <p className="text-sm leading-relaxed" style={{ color: 'rgba(255,255,255,0.65)' }}>
                      {siteData.company.poBox}
                      <br />
                      Kingdom of Saudi Arabia
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div
                    className="w-10 h-10 flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: 'rgba(197,155,39,0.15)' }}
                  >
                    <Phone size={18} style={{ color: 'var(--color-gold)' }} />
                  </div>
                  <div>
                    <div className="text-xs font-semibold tracking-widest uppercase mb-1" style={{ color: 'var(--color-gold)' }}>
                      Phone
                    </div>
                    <a
                      href={`tel:${siteData.company.phone}`}
                      className="text-sm block hover:text-white transition-colors"
                      style={{ color: 'rgba(255,255,255,0.65)' }}
                    >
                      {siteData.company.phone}
                    </a>
                    <a
                      href={`tel:${siteData.company.phoneAlt}`}
                      className="text-sm block hover:text-white transition-colors"
                      style={{ color: 'rgba(255,255,255,0.65)' }}
                    >
                      {siteData.company.phoneAlt}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div
                    className="w-10 h-10 flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: 'rgba(197,155,39,0.15)' }}
                  >
                    <Mail size={18} style={{ color: 'var(--color-gold)' }} />
                  </div>
                  <div>
                    <div className="text-xs font-semibold tracking-widest uppercase mb-1" style={{ color: 'var(--color-gold)' }}>
                      Email
                    </div>
                    <a
                      href={`mailto:${siteData.company.email}`}
                      className="text-sm hover:text-white transition-colors"
                      style={{ color: 'rgba(255,255,255,0.65)' }}
                    >
                      {siteData.company.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div
                    className="w-10 h-10 flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: 'rgba(197,155,39,0.15)' }}
                  >
                    <Printer size={18} style={{ color: 'var(--color-gold)' }} />
                  </div>
                  <div>
                    <div className="text-xs font-semibold tracking-widest uppercase mb-1" style={{ color: 'var(--color-gold)' }}>
                      Fax
                    </div>
                    <p className="text-sm" style={{ color: 'rgba(255,255,255,0.65)' }}>
                      {siteData.company.fax}
                    </p>
                  </div>
                </div>
              </motion.div>
            </motion.div>

            {/* Right: Contact form */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="p-8 lg:p-10"
              style={{ backgroundColor: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
            >
              <h3
                className="text-2xl font-semibold text-white mb-6"
                style={{ fontFamily: 'var(--font-headline)' }}
              >
                Send Us a Message
              </h3>
              {submitted ? (
                <div className="py-12 text-center space-y-4">
                  <CheckCircle2 size={44} className="mx-auto" style={{ color: 'var(--color-gold)' }} />
                  <h4 className="text-2xl text-white font-semibold" style={{ fontFamily: 'var(--font-headline)' }}>
                    Message Received
                  </h4>
                  <p className="text-sm max-w-sm mx-auto" style={{ color: 'rgba(255,255,255,0.65)' }}>
                    Thank you for reaching out to Binzagr Company. Our team in Jeddah will respond shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="btn-outline text-xs mt-2"
                    style={{ color: 'white', borderColor: 'rgba(255,255,255,0.35)' }}
                  >
                    Send Another Inquiry
                  </button>
                </div>
              ) : (
                <form
                  className="space-y-4"
                  onSubmit={(e) => {
                    e.preventDefault()
                    setSubmitted(true)
                  }}
                >
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold tracking-wide uppercase mb-2" style={{ color: 'var(--color-gold)' }}>
                        Name
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Your name"
                        className="w-full px-4 py-3 text-sm bg-transparent border text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500 transition-colors"
                        style={{ borderColor: 'rgba(255,255,255,0.15)' }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold tracking-wide uppercase mb-2" style={{ color: 'var(--color-gold)' }}>
                        Company
                      </label>
                      <input
                        type="text"
                        placeholder="Your company"
                        className="w-full px-4 py-3 text-sm bg-transparent border text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500 transition-colors"
                        style={{ borderColor: 'rgba(255,255,255,0.15)' }}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold tracking-wide uppercase mb-2" style={{ color: 'var(--color-gold)' }}>
                      Email
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="your@email.com"
                      className="w-full px-4 py-3 text-sm bg-transparent border text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500 transition-colors"
                      style={{ borderColor: 'rgba(255,255,255,0.15)' }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold tracking-wide uppercase mb-2" style={{ color: 'var(--color-gold)' }}>
                      Message
                    </label>
                    <textarea
                      rows={5}
                      required
                      placeholder="Tell us about your inquiry..."
                      className="w-full px-4 py-3 text-sm bg-transparent border text-white placeholder-gray-500 focus:outline-none focus:border-yellow-500 transition-colors resize-none"
                      style={{ borderColor: 'rgba(255,255,255,0.15)' }}
                    />
                  </div>
                  <button type="submit" className="btn-primary w-full justify-center">
                    Send Message
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        </div>
      </div>

      {/* Footer bar */}
      <div
        className="border-t py-8"
        style={{ borderColor: 'rgba(255,255,255,0.08)' }}
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 flex items-center justify-center font-bold text-white text-sm"
              style={{ backgroundColor: 'var(--color-crimson)', fontFamily: 'var(--font-headline)' }}
            >
              B
            </div>
            <div>
              <div className="text-sm font-semibold text-white" style={{ fontFamily: 'var(--font-headline)' }}>
                Binzagr Company
              </div>
              <div className="text-xs" style={{ color: 'rgba(255,255,255,0.35)', letterSpacing: '0.1em' }}>
                Est. 1881 · Jeddah, KSA
              </div>
            </div>
          </div>

          {/* Copyright */}
          <p className="text-xs text-center" style={{ color: 'rgba(255,255,255,0.3)' }}>
            © {new Date().getFullYear()} Binzagr Company. All rights reserved. · P.O. Box 54, Jeddah 21411, KSA
          </p>

          {/* Social */}
          <div className="flex items-center gap-4">
            <a
              href={siteData.company.social.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="w-9 h-9 flex items-center justify-center border transition-all hover:border-yellow-500 hover:text-yellow-400"
              style={{ borderColor: 'rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.4)' }}
              aria-label="LinkedIn"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                <rect width="4" height="12" x="2" y="9" />
                <circle cx="4" cy="4" r="2" />
              </svg>
            </a>
            <a
              href={siteData.company.social.twitter}
              target="_blank"
              rel="noopener noreferrer"
              className="w-9 h-9 flex items-center justify-center border transition-all hover:border-yellow-500 hover:text-yellow-400"
              style={{ borderColor: 'rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.4)' }}
              aria-label="Twitter"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
              </svg>
            </a>
            <a
              href={siteData.company.social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="w-9 h-9 flex items-center justify-center border transition-all hover:border-yellow-500 hover:text-yellow-400"
              style={{ borderColor: 'rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.4)' }}
              aria-label="Instagram"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
              </svg>
            </a>
            <a
              href={siteData.company.website}
              target="_blank"
              rel="noopener noreferrer"
              className="w-9 h-9 flex items-center justify-center border transition-all hover:border-yellow-500 hover:text-yellow-400"
              style={{ borderColor: 'rgba(255,255,255,0.15)', color: 'rgba(255,255,255,0.4)' }}
              aria-label="Website"
            >
              <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
