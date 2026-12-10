import { Addons } from './components/Addons'
import { Basics } from './components/Basics'
import { BusinessModels } from './components/BusinessModels'
import { ChainBand } from './components/ChainBand'
import { Deliverables } from './components/Deliverables'
import { Footer } from './components/Footer'
import { Hero } from './components/Hero'
import { IntroVideo } from './components/IntroVideo'
import { Navbar } from './components/Navbar'
import { Plans } from './components/Plans'
import { Platforms } from './components/Platforms'
import { Process } from './components/Process'
import { Requirements } from './components/Requirements'
import { Resources } from './components/Resources'
import { site } from './content/site'
import { ThemeProvider } from './hooks/useTheme'
import { usePointerFx } from './hooks/usePointerFx'
import { useReveal } from './hooks/useReveal'

export function App() {
  useReveal()
  usePointerFx()
  const { sections } = site

  return (
    <ThemeProvider>
      <a className="skip-link" href="#main">
        跳到主要内容
      </a>
      <Navbar />
      <main id="main">
        <Hero />
        {sections.chain ? <ChainBand /> : null}
        {sections.models ? <BusinessModels /> : null}
        {sections.deliverables ? <Deliverables /> : null}
        {sections.basics ? <Basics /> : null}
        {sections.plans ? <Plans /> : null}
        {sections.addons ? <Addons /> : null}
        {sections.process ? <Process /> : null}
        {sections.requirements ? <Requirements /> : null}
        {sections.resources ? <Resources /> : null}
        {sections.video ? <IntroVideo /> : null}
        {sections.platforms ? <Platforms /> : null}
      </main>
      <Footer />
    </ThemeProvider>
  )
}
