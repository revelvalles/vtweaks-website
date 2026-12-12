import Hero from './sections/Hero'
import Workspace from './sections/Workspace'
import Situaciones from './sections/Situaciones'
import HowItWorks from './sections/HowItWorks'
import Why from './sections/Why'
import Faq from './sections/Faq'
import Cta from './sections/Cta'
import Footer from './sections/Footer'

export default function App() {
  return (
    <>
      <Hero />
      <main>
        <Workspace />
        <Situaciones />
        <HowItWorks />
        <Why />
        <Faq />
        <Cta />
      </main>
      <Footer />
    </>
  )
}
