import { useEffect, useState } from 'react'
import Home from './pages/Home.jsx'
import Onboarding from './pages/Onboarding.jsx'
import Profile from './pages/Profile.jsx'
import CareerDiscovery from './pages/CareerDiscovery.jsx'
import LearningRoadmap from './pages/LearningRoadmap.jsx'
import Dashboard from './pages/Dashboard.jsx'
import './styles/onboarding.css'
import './styles/discovery.css'
import './styles/roadmap.css'
import './styles/dashboard.css'
import './styles/premium.css'
import './styles/home.css'

export default function App() {
  const [path, setPath] = useState(window.location.pathname)
  useEffect(() => {
    const onPop = () => setPath(window.location.pathname)
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])
  const navigate = (next) => {
    window.history.pushState({}, '', next)
    setPath(next)
    window.scrollTo(0, 0)
  }
  if (path.startsWith('/onboarding')) return <Onboarding onComplete={() => navigate('/discover')} onHome={() => navigate('/')} />
  if (path.startsWith('/profile')) return <Profile onHome={() => navigate('/')} onEdit={() => navigate('/onboarding')} onRoadmap={() => navigate('/roadmap')} onDashboard={() => navigate('/dashboard')} />
  if (path.startsWith('/discover')) return <CareerDiscovery onHome={() => navigate('/')} onEdit={() => navigate('/onboarding')} onProfile={() => navigate('/profile')} onDashboard={() => navigate('/dashboard')} onRoadmap={(title) => { try { if (title) localStorage.setItem('skillsnap-selected-career', title) } catch { /* The roadmap screen reports unavailable storage. */ } navigate('/roadmap') }} />
  if (path.startsWith('/roadmap')) return <LearningRoadmap onHome={() => navigate('/')} onDiscover={() => navigate('/discover')} onProfile={() => navigate('/profile')} onDashboard={() => navigate('/dashboard')} onEdit={() => navigate('/onboarding')} />
  if (path.startsWith('/dashboard')) return <Dashboard onHome={() => navigate('/')} onDiscover={() => navigate('/discover')} onRoadmap={() => navigate('/roadmap')} onProfile={() => navigate('/profile')} onEdit={() => navigate('/onboarding')} />
  return <Home onStart={() => navigate('/onboarding')} onExplore={() => navigate('/discover')} />
}
