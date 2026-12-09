import { Addons } from './components/Addons'
import { BusinessModels } from './components/BusinessModels'
import { ChainBand } from './components/ChainBand'
import { Deliverables } from './components/Deliverables'
import { Footer } from './components/Footer'
import { Hero } from './components/Hero'
import { Navbar } from './components/Navbar'
import { Plans } from './components/Plans'
import { Platforms } from './components/Platforms'
import { Process } from './components/Process'
import { Requirements } from './components/Requirements'
import { Resources } from './components/Resources'
import { ThemeProvider } from './hooks/useTheme'
import { useReveal } from './hooks/useReveal'

export function App() {
  useReveal()

  return (
    <ThemeProvider>
      <a className="skip-link" href="#main">
        跳到主要内容
      </a>
      <Navbar />
      <main id="main">
        <Hero />
        <ChainBand />
        <BusinessModels />
        <Deliverables />
        <Plans />
        <Addons />
        <Process />
        <Requirements />
        <Resources />
        <Platforms />
      </main>
      <Footer />
    </ThemeProvider>
  )
}
