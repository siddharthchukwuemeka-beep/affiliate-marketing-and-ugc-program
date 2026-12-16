import { AnimatePresence, motion } from 'framer-motion';
import { Route, Routes, useLocation } from 'react-router-dom';
import { PageFrame } from './components.jsx';
import { Home, Creators, Brands, Join, Login, Dashboard, InfoPage, HeroFilm } from './pages.jsx';
import AffiliatePage from './AffiliatePage.jsx';
import HowItWorksPage from './HowItWorksPage.jsx';
import { AuthProvider, useAuth } from './auth.jsx';

function AnimatedRoute({ children }) { const location = useLocation(); return <AnimatePresence mode="wait"><motion.div key={location.pathname} initial={false} animate={{ opacity: 1 }} exit={{ opacity: 1 }} transition={{ duration: .18 }}>{children}</motion.div></AnimatePresence>; }

function AppContent() { const { isAuthenticated } = useAuth(); const location = useLocation(); const showGlobalVideo = !isAuthenticated; return <PageFrame className={location.pathname === '/brands' ? 'brand-directory-page' : ''} background={showGlobalVideo ? <HeroFilm global showBoard={location.pathname === '/'} /> : null}><AnimatedRoute><Routes>
  <Route path="/" element={<Home/>}/><Route path="/affiliate" element={<AffiliatePage/>}/><Route path="/creators" element={<Creators/>}/><Route path="/brands" element={<Brands/>}/><Route path="/how-it-works" element={<HowItWorksPage/>}/><Route path="/join" element={<Join/>}/><Route path="/login" element={<Login/>}/><Route path="/dashboard" element={<Dashboard/>}/>
  <Route path="/about" element={<InfoPage page="about"/>}/><Route path="/contact" element={<InfoPage page="contact"/>}/><Route path="/faq" element={<InfoPage page="faq"/>}/><Route path="*" element={<Home/>}/>
</Routes></AnimatedRoute></PageFrame>; }

export default function App() { return <AuthProvider><AppContent/></AuthProvider>; }
