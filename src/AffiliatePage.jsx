import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Check, ChevronDown, Link2, MousePointer2, Search, ShieldCheck, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import { Eyebrow, FinePrint, SectionHeading } from './components.jsx';

const steps = [
  { number: '01', title: 'Join Northstar', copy: 'Create your account and complete the affiliate registration process.' },
  { number: '02', title: 'Discover opportunities', copy: 'Explore available affiliate programs, products, services, and promotional campaigns.' },
  { number: '03', title: 'Share your referral links', copy: 'Promote eligible products through social media, websites, blogs, and other approved marketing channels.' },
  { number: '04', title: 'Earn commissions', copy: 'Qualifying purchases or actions may earn commission according to the relevant campaign terms.' },
];

const benefits = [
  'Remote participation from home',
  'Flexible promotional activities',
  'Access to different product categories',
  'Unique referral tracking links',
  'Performance monitoring',
  'Marketing resources',
  'Opportunities to develop digital marketing skills',
];

const brands = [
  { name: 'Amazon', slug: 'amazon', mark: 'a', color: '#f6a623', category: 'E-commerce' },
  { name: 'Google', slug: 'google', mark: 'G', color: '#4285F4', category: 'Technology' },
  { name: 'Microsoft', slug: 'microsoft', mark: '▦', color: '#43a5f5', category: 'Technology' },
  { name: 'Shopify', slug: 'shopify', mark: 'S', color: '#78a944', category: 'E-commerce tools' },
  { name: 'eBay', slug: 'ebay', mark: 'e', color: '#e53238', category: 'Marketplace' },
  { name: 'Adobe', slug: 'adobe', mark: 'A', color: '#ed3c32', category: 'Creative tools' },
];

const questions = [
  ['Who can join?', 'The program may suit beginners, students, content creators, working professionals, and people interested in digital marketing. Requirements vary by affiliate program.'],
  ['Do I need prior affiliate experience?', 'Not every opportunity requires previous experience. A willingness to learn, consistency, and following promotional guidelines are important.'],
  ['How are commissions determined?', 'Each program sets its own commission structure, qualifying actions, attribution rules, approval process, and payment terms. Review those terms before promoting.'],
];

function AffiliateHero() {
  return <section className="affiliate-page-hero"><div className="affiliate-page-hero-inner"><Eyebrow light>NORTHSTAR AFFILIATE MARKETING</Eyebrow><h1>Turn your online reach<br/><em>into earning opportunities.</em></h1><p>Welcome to the Northstar Affiliate Marketing Program. Explore affiliate marketing, discover promotional campaigns, and participate in performance-based earning opportunities.</p><div className="affiliate-hero-actions"><Link className="button button-lilac" to="/join">Join Northstar <ArrowRight size={16}/></Link><a className="button button-quiet" href="#affiliate-how-it-works">How it works <ArrowDownIcon/></a></div><div className="affiliate-hero-note"><ShieldCheck size={15}/> Remote participation · Program terms vary</div></div><div className="affiliate-hero-art" aria-hidden="true"><div className="affiliate-art-glow"/><div className="affiliate-art-card"><span className="affiliate-art-kicker">NORTHSTAR / AFFILIATE</span><div className="affiliate-art-icon"><Link2 size={24}/></div><strong>Share what<br/>you value.</strong><div className="affiliate-art-line"/><span className="affiliate-art-foot">DISCOVER · DISCLOSE · TRACK</span></div><div className="affiliate-art-chip chip-link"><Link2 size={15}/><span>Referral link<br/><b>Ready to share</b></span></div><div className="affiliate-art-chip chip-click"><MousePointer2 size={16}/><span>Qualifying action<br/><b>Tracked by program</b></span></div><span className="affiliate-art-orbit orbit-a"/><span className="affiliate-art-orbit orbit-b"/></div></section>;
}

function AffiliateLogoFallback({ brand }) {
  if (brand.name === 'Microsoft') return <svg className="affiliate-brand-logo-fallback-svg microsoft-logo" viewBox="0 0 32 32" aria-hidden="true"><rect x="1" y="1" width="13" height="13" fill="#f25022"/><rect x="18" y="1" width="13" height="13" fill="#7fba00"/><rect x="1" y="18" width="13" height="13" fill="#00a4ef"/><rect x="18" y="18" width="13" height="13" fill="#ffb900"/></svg>;
  if (brand.name === 'Adobe') return <svg className="affiliate-brand-logo-fallback-svg adobe-logo" viewBox="0 0 36 36" aria-hidden="true"><path fill="#ed1c24" d="M0 0h14L0 36V0Zm22 0h14v36L22 0Zm-5.2 14.8 6.7 14.4h-5.1l-1.6-3.8h-5.4l2.2-4.9 6.3 8.7"/></svg>;
  if (brand.name === 'Amazon') return <svg className="affiliate-brand-logo-fallback-svg amazon-logo" viewBox="0 0 44 32" aria-hidden="true"><path fill="none" stroke="#ff9900" strokeWidth="3" strokeLinecap="round" d="M5 22c9 7 24 7 33-1"/><path fill="#ff9900" d="m33 16 8 3-6 7z"/></svg>;
  return <span className="affiliate-brand-mark-fallback">{brand.mark}</span>;
}

function ArrowDownIcon() { return <ChevronDown size={15} className="arrow-down-rotate"/>; }

function AffiliateBrandGrid() {
  return <div className="affiliate-brand-grid">{brands.map((brand, index) => <article className="affiliate-brand-card" key={brand.name}><span className="affiliate-brand-index">0{index + 1}</span><div className="affiliate-brand-lockup"><span className="affiliate-brand-logo-wrap" style={{ '--affiliate-brand': brand.color }}><AffiliateLogoFallback brand={brand}/></span><b>{brand.name}</b></div><span className="affiliate-brand-category">{brand.category}</span></article>)}</div>;
}

export default function AffiliatePage() {
  const [openQuestion, setOpenQuestion] = useState(0);
  return <div className="affiliate-page">
    <AffiliateHero/>
    <section className="affiliate-introduction"><div className="section-shell affiliate-intro-layout"><div><Eyebrow>SHARE WHAT YOU VALUE</Eyebrow><h2>Make recommendations.<br/><em>Build experience.</em></h2></div><div className="affiliate-intro-copy"><p>Through affiliate marketing, you can promote eligible products and services using unique referral links. When someone completes a qualifying purchase or action through your link, you may earn a commission according to the applicable program terms.</p><p>You can manage your promotional activities remotely and build your affiliate marketing experience from the comfort of your home.</p><FinePrint>Commissions depend on qualifying activity, program approval, and each program’s current terms. Earnings are not guaranteed.</FinePrint></div></div></section>

    <section className="affiliate-how-section" id="affiliate-how-it-works"><div className="section-shell"><SectionHeading eyebrow="HOW NORTHSTAR AFFILIATE MARKETING WORKS" title={<>A clear path from<br/><em>discovery to sharing.</em></>} copy="Explore at your pace. Each individual program sets its own eligibility requirements, promotional rules, commission structure, and payment terms."/><div className="affiliate-step-grid">{steps.map(step => <article className="affiliate-step-card" key={step.number}><span className="affiliate-step-number">{step.number}</span><span className="affiliate-step-line"/><h3>{step.title}</h3><p>{step.copy}</p></article>)}</div></div></section>

    <section className="affiliate-benefits-section"><div className="section-shell affiliate-benefits-layout"><div className="affiliate-benefits-copy"><Eyebrow light>WHY CHOOSE NORTHSTAR?</Eyebrow><h2>Flexible tools for<br/><em>your next chapter.</em></h2><p>Take part remotely, explore product categories, and build digital marketing skills while managing your activity from home.</p><Link className="button button-lilac" to="/join">Start your journey <ArrowRight size={16}/></Link></div><div className="affiliate-benefits-list">{benefits.map((benefit, index) => <div className="affiliate-benefit-row" key={benefit}><span>0{index + 1}</span><b>{benefit}</b><Check size={15}/></div>)}</div></div></section>

    <section className="affiliate-brands-section"><div className="section-shell"><div className="affiliate-brands-heading"><SectionHeading eyebrow="EXPLORE RECOGNIZED COMPANIES" title={<>Find a category<br/><em>that fits.</em></>} copy="Discover independently available affiliate opportunities across recognizable companies and platforms."/><p>Examples may include Amazon, Google, Microsoft, Shopify, eBay, Adobe, and others.</p></div><AffiliateBrandGrid/><FinePrint>Brand names are examples for discovery only. Check independently with each company for current availability, eligibility, promotional policies, and commission terms. No partnership or endorsement is implied.</FinePrint></div></section>

    <section className="affiliate-faq-section"><div className="section-shell affiliate-faq-layout"><div><Eyebrow>GOOD TO KNOW</Eyebrow><h2>Questions before<br/><em>you get started?</em></h2><p>A few helpful details about the Northstar affiliate program.</p><Link className="text-link" to="/contact">Ask Northstar support <ArrowRight size={15}/></Link></div><div className="affiliate-faq-list">{questions.map(([question, answer], index) => <article className={openQuestion === index ? 'affiliate-faq-item is-open' : 'affiliate-faq-item'} key={question}><button onClick={() => setOpenQuestion(openQuestion === index ? -1 : index)} aria-expanded={openQuestion === index}><span>{question}</span><ChevronDown size={17}/></button>{openQuestion === index && <p>{answer}</p>}</article>)}</div></div></section>

    <section className="affiliate-final-cta"><div className="section-shell"><Eyebrow light>START YOUR NORTHSTAR JOURNEY</Eyebrow><h2>Explore. Learn.<br/><em>Build your experience.</em></h2><p>Discover opportunities, develop your promotional skills, and work toward building your affiliate marketing experience.</p><Link className="button button-lilac" to="/join">Join the Northstar Affiliate Marketing Program <ArrowRight size={16}/></Link><span>Participation and earnings are subject to each program’s terms.</span></div></section>
  </div>;
}
