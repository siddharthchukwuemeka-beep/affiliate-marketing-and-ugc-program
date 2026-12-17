import { AnimatePresence, motion } from 'framer-motion';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { PageFrame } from './components.jsx';
import { Home, Creators, Brands, Join, Login, InfoPage, HeroFilm } from './pages.jsx';
import DashboardApp from './DashboardApp.jsx';
import AffiliatePage from './AffiliatePage.jsx';
import HowItWorksPage from './HowItWorksPage.jsx';
import { AuthProvider, useAuth } from './auth.jsx';
import AdminDashboard from './AdminDashboard.jsx';
import { useEffect, useState } from 'react';

function AnimatedRoute({ children }) {
  const location = useLocation();
  return <AnimatePresence mode="wait"><motion.div key={location.pathname} initial={false} animate={{ opacity:1 }} exit={{ opacity:1 }} transition={{duration:.18}}>{children}</motion.div></AnimatePresence>;
}

function AppContent() {
  const { isAuthenticated, authLoading } = useAuth();
  const location = useLocation();

  if (authLoading) return <div className="nx-session-loading"><span/><p>Restoring your Northstar session</p></div>;
  if (isAuthenticated && location.pathname === '/dashboard') return <DashboardApp/>;
  if (isAuthenticated && location.pathname === '/admin') return <ProtectedAdminDashboard/>;

  const showGlobalVideo = !isAuthenticated;
  return <PageFrame className={location.pathname === '/brands' ? 'brand-directory-page' : ''} background={showGlobalVideo ? <HeroFilm global showBoard={location.pathname === '/'}/> : null}><AnimatedRoute><Routes>
    <Route path="/" element={<Home/>}/>
    <Route path="/affiliate" element={<AffiliatePage/>}/>
    <Route path="/creators" element={<Creators/>}/>
    <Route path="/brands" element={<Brands/>}/>
    <Route path="/how-it-works" element={<HowItWorksPage/>}/>
    <Route path="/join" element={<Join/>}/>
    <Route path="/login" element={<Login/>}/>
    <Route path="/dashboard" element={isAuthenticated ? <DashboardApp/> : <Navigate to="/login" replace/>}/>
    <Route path="/about" element={<InfoPage page="about"/>}/>
    <Route path="/contact" element={<InfoPage page="contact"/>}/>
    <Route path="/faq" element={<InfoPage page="faq"/>}/>
    <Route path="*" element={<Home/>}/>
  </Routes></AnimatedRoute></PageFrame>;
}

function ProtectedAdminDashboard(){
  const {apiRequest}=useAuth();
  const [allowed,setAllowed]=useState(null);
  useEffect(()=>{apiRequest('/auth/admin-status').then(data=>setAllowed(Boolean(data.isAdministrator))).catch(()=>setAllowed(false))},[apiRequest]);
  if(allowed===null)return <div className="nx-session-loading"><span/><p>Verifying administrator privileges</p></div>;
  return allowed?<AdminDashboard/>:<Navigate to="/dashboard" replace/>;
}

export default function App() { return <AuthProvider><AppContent/></AuthProvider>; }
