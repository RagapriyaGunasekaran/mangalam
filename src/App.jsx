import { Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import Navbar from './components/Navbar'
import PageTransition from './components/PageTransition'
import Home from './pages/Home'
import Venues from './pages/Venues'
import Decor from './pages/Decor'
import Food from './pages/Food'
import Cards from './pages/Cards'
import Services from './pages/Services'
import Cart from './pages/Cart'

const page = (el) => <PageTransition>{el}</PageTransition>

export default function App() {
  const location = useLocation()

  return (
    <>
      <Navbar />
      <AnimatePresence
        mode="wait"
        onExitComplete={() => window.scrollTo({ top: 0, left: 0, behavior: 'instant' })}
      >
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={page(<Home />)} />
          <Route path="/venues" element={page(<Venues />)} />
          <Route path="/decor" element={page(<Decor />)} />
          <Route path="/food" element={page(<Food />)} />
          <Route path="/cards" element={page(<Cards />)} />
          <Route path="/services" element={page(<Services />)} />
          <Route path="/cart" element={page(<Cart />)} />
        </Routes>
      </AnimatePresence>
    </>
  )
}