import Navbar from './components/Navbar'
import HeroSection from './components/HeroSection'
import AboutSection from './components/AboutSection'
import BusinessSection from './components/BusinessSection'
import BrandsSection from './components/BrandsSection'
import LegacySection from './components/LegacySection'
import ContactFooter from './components/ContactFooter'

function App() {
  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--color-ivory)' }}>
      <Navbar />
      <main>
        <HeroSection />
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
