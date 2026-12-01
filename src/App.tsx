import { motion, useScroll, useSpring } from 'framer-motion'
import Navbar from './components/Navbar'
import JourneySection from './journey/JourneySection'
import VigaShowcase from './components/VigaShowcase'
import AboutSection from './components/AboutSection'
import BusinessSection from './components/BusinessSection'
import BrandsSection from './components/BrandsSection'
import LegacySection from './components/LegacySection'
import ContactFooter from './components/ContactFooter'

function App() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  })

  return (
    <div className="min-h-screen relative" style={{ backgroundColor: 'var(--color-ivory)' }}>
      {/* Top scroll progress bar */}
      <motion.div
        style={{
          scaleX,
          transformOrigin: '0%',
          background: 'linear-gradient(90deg, var(--color-crimson), var(--color-gold))',
        }}
        className="fixed top-0 left-0 right-0 h-[3px] z-[60] pointer-events-none"
      />
      <Navbar />
      <main>
        <JourneySection />
        <VigaShowcase />
        <AboutSection />
        <BusinessSection />
        <BrandsSection />
        <LegacySection />
        <ContactFooter />
      </main>
    </div>
  )
}

export default App
