import { Link, NavLink } from 'react-router-dom';
import { useState } from 'react';
import { ArrowDownRight, ArrowRight, Menu, X, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from './auth.jsx';

const links = [
  ['Home', '/'], ['Affiliate', '/affiliate'], ['UGC creators', '/creators'], ['Brand directory', '/brands'], ['How it works', '/how-it-works'],
];

export function Header() {
  const [open, setOpen] = useState(false);
  const { isAuthenticated, logout } = useAuth();
  return <header className="site-header"><div className="nav-wrap">
    <Link className="brand-lockup" to="/" onClick={() => setOpen(false)}><span className="brand-symbol"><span /></span><span>northstar<span className="brand-period">.</span></span></Link>
    <nav className={open ? 'main-nav is-open' : 'main-nav'}>{links.map(([label, path]) => <NavLink key={label} to={path} onClick={() => setOpen(false)}>{label}</NavLink>)}
      <div className="mobile-actions">{isAuthenticated ? <><Link className="nav-login" to="/dashboard" onClick={() => setOpen(false)}>My dashboard</Link><button className="nav-login nav-logout" onClick={() => { logout(); setOpen(false); }}>Log out</button></> : <><Link className="nav-login" to="/login" onClick={() => setOpen(false)}>Log in</Link><Link className="button button-dark" to="/join" onClick={() => setOpen(false)}>Get started <ArrowRight size={15}/></Link></>}</div>
    </nav>
    <div className="nav-actions">{isAuthenticated ? <><Link className="nav-login" to="/dashboard">My dashboard</Link><button className="nav-login nav-logout" onClick={logout}>Log out</button></> : <><Link className="nav-login" to="/login">Log in</Link><Link className="button button-dark nav-cta" to="/join">Get started <ArrowRight size={15}/></Link></>}</div>
    <button className="menu-toggle" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button>
  </div></header>;
}

export function Footer() {
  return <footer className="footer"><div className="footer-top"><Link className="brand-lockup" to="/"><span className="brand-symbol"><span /></span><span>northstar<span className="brand-period">.</span></span></Link><p>Make your next move count.</p><Link className="footer-cta" to="/join">Find your starting point <ArrowRight size={16}/></Link></div><div className="footer-bottom"><span>© 2026 Northstar Network</span><span>Independent opportunity discovery. No brand affiliations are implied.</span><div><Link to="/about">About</Link><Link to="/contact">Contact</Link><Link to="/faq">FAQs</Link></div></div></footer>;
}

export function PageFrame({ children, background, className = '' }) { return <div className={`site-frame ${background ? 'has-video-backdrop' : ''} ${className}`.trim()}>{background}<Header/><main>{children}</main><Footer/></div>; }

export function Eyebrow({ children, light = false }) { return <div className={light ? 'eyebrow eyebrow-light' : 'eyebrow'}><span className="eyebrow-dot"/>{children}</div>; }

export function BrandMark({ brand, small = false }) { return <span className={`brand-mark ${small ? 'brand-mark-small' : ''}`} style={{ '--brand-color': brand.color }}>{brand.mark}</span>; }

export function OpportunityCard({ item, index = 0 }) {
  return <motion.article className="opportunity-card" initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .2 }} transition={{ delay: index * .07, duration: .5 }}>
    <div className="opp-top"><BrandMark brand={item}/><span className="opp-kind">{item.kind}</span></div><span className="opp-tag">{item.tag}</span><h3>{item.title}</h3><p>{item.detail}</p><div className="opp-bottom"><span>{item.status}</span><Link to="/join" aria-label={`Explore ${item.title}`}><ArrowDownRight size={18}/></Link></div>
  </motion.article>;
}

export function SectionHeading({ eyebrow, title, copy, light = false, centered = false }) { return <div className={`section-heading ${light ? 'heading-light' : ''} ${centered ? 'heading-centered' : ''}`}>
  {eyebrow && <Eyebrow light={light}>{eyebrow}</Eyebrow>}<h2>{title}</h2>{copy && <p>{copy}</p>}
</div>; }

export function FinePrint({ children }) { return <p className="fine-print"><Sparkles size={13}/>{children}</p>; }
