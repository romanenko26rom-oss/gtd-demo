import BackgroundLayers from './components/BackgroundLayers'
import Blog from './components/Blog'
import Clients from './components/Clients'
import DemoBanner from './components/DemoBanner'
import Footer from './components/Footer'
import Hero from './components/Hero'
import Highlights from './components/Highlights'
import Loader from './components/Loader'
import MeetTheDeveloper from './components/MeetTheDeveloper'
import MiamiSection from './components/MiamiSection'
import Navbar from './components/Navbar'
import NavigationMenu from './components/NavigationMenu'
import Services from './components/Services'
import YNNeonLoader from './components/YNNeonLoader'
import { LoaderProvider } from './context/LoaderContext'
import { ScrollProvider } from './context/ScrollContext'

function App() {
  return (
    <LoaderProvider>
      <ScrollProvider>
        <BackgroundLayers />
        <Loader />
        <YNNeonLoader />
        <DemoBanner />
        <Navbar />
        <NavigationMenu />
        <main id="main-content">
          <Hero />
          <MeetTheDeveloper />
          <Services />
          <MiamiSection />
          <Highlights />
          <Clients />
          <Blog />
        </main>
        <Footer />
      </ScrollProvider>
    </LoaderProvider>
  )
}

export default App
