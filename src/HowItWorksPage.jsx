import { Link } from 'react-router-dom';
import { ArrowRight, Check, CirclePlay, MousePointer2, ShieldCheck, TrendingUp, UserRoundPlus, WalletCards } from 'lucide-react';
import { Eyebrow, SectionHeading } from './components.jsx';

const affiliateSteps = [
  ['01', 'Register with Northstar', 'Create your account and select Affiliate Marketing during registration.'],
  ['02', 'Discover opportunities', 'Browse affiliate programs, products, services, and campaign details.'],
  ['03', 'Share referral links', 'Promote eligible offers through approved channels using your unique links.'],
  ['04', 'Earn when eligible', 'Qualifying purchases or actions may earn commission under the relevant program terms.'],
];

const creatorSteps = [
  ['01', 'Register as a creator', 'Create your account and choose the UGC Creator Program.'],
  ['02', 'Build your profile', 'Share your interests, creative strengths, and examples of work if available.'],
  ['03', 'Find a campaign', 'Explore brand briefs and apply to projects that fit your skills.'],
  ['04', 'Create and collaborate', 'Produce the requested content and follow the campaign instructions.'],
  ['05', 'Get compensated', 'Approved deliverables may be paid according to agreed project terms.'],
];

const affiliateFit = ['You enjoy recommending products', 'You are interested in digital marketing', 'You like promoting products and services', 'You want to develop online marketing skills'];
const creatorFit = ['You enjoy recording videos', 'You like reviewing products', 'You enjoy creativity and storytelling', 'You are interested in producing content for brands'];

function Steps({ rows, kind }) {
  return <div className={`how-steps how-steps-${kind}`}>{rows.map(([number, title, copy]) => <article className="how-step" key={number}><span className="how-step-number">{number}</span><div className="how-step-rule"/><h3>{title}</h3><p>{copy}</p></article>)}</div>;
}

function FitList({ title, items, icon: Icon, kind }) {
  return <article className={`how-fit-card how-fit-${kind}`}><div className="how-fit-heading"><span><Icon size={18}/></span><div><small>WHICH PATH FITS YOU?</small><h3>{title}</h3></div></div><ul>{items.map(item => <li key={item}><Check size={15}/>{item}</li>)}</ul><Link className="text-link" to={kind === 'affiliate' ? '/affiliate' : '/creators'}>Explore {kind === 'affiliate' ? 'affiliate marketing' : 'UGC creation'} <ArrowRight size={15}/></Link></article>;
}

export default function HowItWorksPage() {
  return <div className="how-page">
    <section className="how-hero"><div className="section-shell how-hero-layout"><div><Eyebrow light>HOW NORTHSTAR WORKS</Eyebrow><h1>Two programs.<br/><em>One platform.</em><br/>Your choice.</h1><p>Getting started is simple. Choose the opportunity that matches your interests and explore how you can participate.</p><Link className="button button-lilac" to="/join">Choose your path <ArrowRight size={16}/></Link></div><div className="how-hero-visual"><div className="how-orbit orbit-outer"/><div className="how-orbit orbit-inner"/><div className="how-center-mark">N<span>.</span></div><div className="how-floating-chip chip-aff"><TrendingUp size={16}/><span>Affiliate marketing<small>Refer · Track · Learn</small></span></div><div className="how-floating-chip chip-ugc"><CirclePlay size={16}/><span>UGC creator<small>Create · Collaborate · Grow</small></span></div><div className="how-floating-chip chip-profile"><UserRoundPlus size={16}/><span>One Northstar profile<small>Explore either path or both</small></span></div></div></div></section>

    <section className="how-program-section"><div className="section-shell"><SectionHeading eyebrow="NORTHSTAR AFFILIATE MARKETING" title={<>Register. Discover.<br/><em>Promote. Earn.</em></>} copy="Join Northstar, explore available affiliate opportunities, and share unique referral links. Qualifying customer activity may earn commissions according to the program terms."/><Steps rows={affiliateSteps} kind="affiliate"/><div className="how-program-foot"><span><MousePointer2 size={16}/> Personalized referral links</span><span><TrendingUp size={16}/> Performance-based activity</span><Link className="text-link" to="/affiliate">View Affiliate Marketing <ArrowRight size={15}/></Link></div></div></section>

    <section className="how-program-section how-ugc-section"><div className="section-shell"><SectionHeading eyebrow="NORTHSTAR UGC CREATOR PROGRAM" title={<>Register. Create.<br/><em>Collaborate. Earn.</em></>} copy="Join as a creator, build your profile, discover available brand campaigns, and create the requested content. Approved projects may provide compensation under agreed terms."/><Steps rows={creatorSteps} kind="creator"/><div className="how-program-foot"><span><CirclePlay size={16}/> Create from home where briefs allow</span><span><WalletCards size={16}/> Compensation for approved projects</span><Link className="text-link" to="/creators">View UGC Creator Program <ArrowRight size={15}/></Link></div></div></section>

    <section className="how-choice-section"><div className="section-shell"><SectionHeading eyebrow="WHICH PROGRAM IS RIGHT FOR YOU?" title={<>Choose what fits.<br/><em>Explore both if you like.</em></>} copy="Your interests can point you toward a starting place. You can explore both programs, subject to their individual eligibility requirements."/><div className="how-fit-grid"><FitList title="Affiliate Marketing" items={affiliateFit} icon={TrendingUp} kind="affiliate"/><FitList title="UGC Creator" items={creatorFit} icon={CirclePlay} kind="creator"/></div></div></section>

    <section className="how-remote-section"><div className="section-shell how-remote-layout"><div><Eyebrow light>START FROM WHEREVER YOU ARE</Eyebrow><h2>Explore remotely,<br/><em>at your own pace.</em></h2></div><div><p>Northstar supports remote participation, allowing eligible members to manage activities from home using the necessary devices and an internet connection.</p><p>Your results depend on your skills, consistency, effort, program eligibility, and the opportunities available. Participation, selection, and earnings are not guaranteed.</p><div className="how-remote-note"><ShieldCheck size={17}/> Review every program’s current requirements and terms before participating.</div></div></div></section>

    <section className="how-final"><div className="section-shell"><Eyebrow light>YOUR NORTHSTAR JOURNEY</Eyebrow><h2>Start from wherever<br/><em>you are.</em></h2><p>Choose your preferred program, complete your registration, and discover the opportunities available to you.</p><Link className="button button-lilac" to="/join">Join Northstar <ArrowRight size={16}/></Link></div></section>
  </div>;
}
