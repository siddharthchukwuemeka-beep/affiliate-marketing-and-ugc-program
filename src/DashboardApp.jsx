import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDownLeft, ArrowRight, ArrowUpRight, BadgeCheck, Bell, ChevronDown, ChevronLeft,
  CircleDollarSign, Copy, CreditCard, Headphones, LayoutDashboard, LogOut, Menu, Megaphone,
  MessageSquareText, Search, Settings, ShieldCheck, TrendingUp, UserRound, WalletCards, X
} from 'lucide-react';
import { useAuth } from './auth.jsx';

const money = value => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(value || 0));
const dateText = value => value ? new Date(value).toLocaleDateString('en-US', { month:'short', day:'numeric', year:'numeric' }) : '—';

function Status({ value = 'ACTIVE' }) {
  const key = String(value).toLowerStart?.() || String(value).toLowerCase();
  return <span className={`nx-status nx-status-${key}`}>{value.replaceAll('_',' ')}</span>;
}

export default function DashboardApp() {
  const { account, apiRequest, logout } = useAuth();
  const navigate = useNavigate();
  const [view, setView] = useState('Overview');
  const [collapsed, setCollapsed] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [overview, setOverview] = useState(null);
  const [campaigns, setCampaigns] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [withdrawals, setWithdrawals] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [supportOpen, setSupportOpen] = useState(false);
  const [supportText, setSupportText] = useState('');
  const [supportSubject, setSupportSubject] = useState('Account support');
  const [search, setSearch] = useState('');
  const [deposits, setDeposits] = useState([]);
  const [withdrawAmount,setWithdrawAmount]=useState('');
  const [withdrawMethod,setWithdrawMethod]=useState('Bank transfer');
  const [withdrawDetails,setWithdrawDetails]=useState('');
  const [depositAmount,setDepositAmount]=useState('');
  const [depositMethod,setDepositMethod]=useState('Bank transfer');
  const [depositReference,setDepositReference]=useState('');
  const [adminStatus,setAdminStatus]=useState(null);

  const programs = account?.programs || [];
  const hasAffiliate = programs.includes('AFFILIATE');
  const hasCreator = programs.includes('UGC');

  const load = async () => {
    setLoading(true); setError('');
    try {
      const [dash, tx, wd, nt, tk, dp] = await Promise.all([
        apiRequest('/dashboard/overview'), apiRequest('/financial/transactions'), apiRequest('/financial/withdrawals'),
        apiRequest('/dashboard/notifications'), apiRequest('/support/tickets'), apiRequest('/financial/deposits')
      ]);
      setOverview(dash); setTransactions(tx.transactions || []); setWithdrawals(wd.withdrawals || []);
      setNotifications(nt.notifications || []); setTickets(tk.tickets || []);
      const types = [...new Set([hasAffiliate ? 'AFFILIATE' : '', hasCreator ? 'UGC' : ''].filter(Boolean))];
      const market = await Promise.all(types.map(type => apiRequest(`/campaigns?type=${type}`)));
      setCampaigns(market.flatMap(item => item.campaigns || []));
      setDeposits(dp.deposits || []);
      try { const adminStatusResponse = await apiRequest('/auth/admin-status'); setAdminStatus(adminStatusResponse); } catch { setAdminStatus({ isAdministrator:false }); }
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [account?.id]);

  const copyText = async (text, message) => {
    try { await navigator.clipboard.writeText(text); setNotice(message); }
    catch { setNotice('Copy unavailable in this browser.'); }
  };

  const signOut = async () => { await logout(); navigate('/'); };

  const addProgram = async program => {
    try {
      await apiRequest('/dashboard/programs', { method:'PATCH', body:JSON.stringify({ programs:[...new Set([...programs,program])] }) });
      setNotice(`${program === 'UGC' ? 'Creator' : 'Affiliate'} workspace activated.`); window.location.reload();
    } catch (err) { setNotice(err.message); }
  };

  const submitSupport = async event => {
    event.preventEvent?.();
    event.preventDefault();
    if (supportText.trim().length < 10) { setNotice('Please describe your question in at least 10 characters.'); return; }
    try {
      await apiRequest('/support/tickets', { method:'POST', body:JSON.stringify({ subject:supportSubject, category:'OTHER', message:supportText.trim() }) });
      setSupportText(''); setNotice('Support request sent successfully.'); await load();
    } catch (err) { setNotice(err.message); }
  };

  const submitWithdrawal=async event=>{event.preventDefault();try{await apiRequest('/financial/withdrawals',{method:'POST',body:JSON.stringify({amount:String(withdrawAmount),method:withdrawMethod,paymentDetails:{details:withdrawDetails}})});setWithdrawAmount('');setWithdrawDetails('');setNotice('Withdrawal request submitted.');await load();}catch(err){setNotice(err.message)}};
const submitDeposit=async event=>{event.preventDefault();try{await apiRequest('/financial/deposits',{method:'POST',body:JSON.stringify({amount:String(depositAmount),method:depositMethod,paymentReference:depositReference,proofUrl:'',instructions:''})});setDepositAmount('');setDepositReference('');setNotice('Deposit request submitted for review.');await load();}catch(err){setNotice(err.message)}};

  const navItems = useMemo(() => {
    const items = [{label:'Overview', icon:LayoutDashboard, section:'OVERVIEW'}];
    if (hasAffiliate) items.push({label:'Affiliate', icon:Megaphone, section:'MY WORKSPACES'});
    if (hasCreator) items.push({label:'Creator', icon:CircleDollarSign, section:'MY WORKSPACES'});
    items.push({label:'Opportunities', icon:Search, section:'MY WORKSPACES'});
    items.push({label:'Wallet', icon:WalletCards, section:'FINANCIAL CENTRE'}, {label:'Deposit', icon:ArrowDownLeft, section:'FINANCIAL CENTRE'}, {label:'Withdraw', icon:ArrowUpRight, section:'FINANCIAL CENTRE'}, {label:'Transactions', icon:CreditCard, section:'FINANCIAL CENTRE'});
    items.push({label:'Referrals', icon:TrendingUp, section:'ACCOUNT MANAGEMENT'}, {label:'Notifications', icon:Bell, section:'ACCOUNT MANAGEMENT'}, {label:'Support', icon:MessageSquareText, section:'ACCOUNT MANAGEMENT'}, {label:'Profile', icon:UserRound, section:'ACCOUNT MANAGEMENT'});
    return items;
  }, [hasAffiliate, hasCreator]);

  const sections = [...new Set(navItems.map(item => item.section))];

  const activity = overview?.notifications?.map(item => ({ title:item.title, message:item.message, date:item.createdAt, status:item.readAt ? 'Read' : 'Unread' })) || [];

  return <div className={`nx-shell ${collapsed ? 'nx-collapsed' : ''}`}>
    <aside className={`nx-sidebar ${mobileNav ? 'nx-mobile-open' : ''}`}>
      <div className="nx-brand-row"><button className="nx-brand"><span>N</span><b>Northstar</b></button><button className="nx-collapse" onClick={() => setCollapsed(!collapsed)} aria-label="Collapse sidebar"><ChevronLeft size={16}/></button></div>
      <nav className="nx-nav">{sections.map(section => <div className="nx-nav-section" key={section}><span>{section}</span>{navItems.filter(item => item.section === section).map(item => { const Icon=item.icon; return <button key={item.label} className={view===item.label?'active':''} onClick={() => {setView(item.label); setMobileNav(false);}}><Icon size={17}/><b>{item.label}</b>{item.label==='Notifications' && notifications.some(n=>!n.readAt) && <i>{notifications.filter(n=>!n.readAt).length}</i>}</button>; })}</div>)}</nav>
      <div className="nx-sidebar-user"><div className="nx-avatar">{account?.name?.charAt(0)?.toUpperCase()}</div><div><b>{account?.name}</b><span><Status value={account?.status}/></span></div></div>
    </aside>

    <div className="nx-app">
      <header className="nx-topbar"><button className="nx-mobile-menu" onClick={() => setMobileNav(!mobileNav)}>{mobileNav?<X size={18}/>:<Menu size={18}/>}</button><div className="nx-title"><span>Northstar workspace</span><h1>{view}</h1></div><label className="nx-search"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search your account"/><kbd>⌘ K</kbd></label><div className="nx-top-actions"><button className="nx-icon-button" onClick={()=>setView('Notifications')} aria-label="Notifications"><Bell size={18}/>{notifications.some(n=>!n.readAt)&&<i/>}</button>{account?.isAdministrator&&<button className="nx-switch-admin" onClick={()=>navigate('/admin')}><ShieldCheck size={14}/>Switch to Admin</button>}<button className="nx-profile-button" onClick={()=>setView('Profile')}><div className="nx-avatar small">{account?.name?.charAt(0)?.toUpperCase()}</div><div><b>{account?.name}</b><span>{account?.isAdministrator?'Administrator':'Member'}</span></div><ChevronDown size={15}/></button><button className="nx-icon-button nx-signout" onClick={signOut} aria-label="Log out"><LogOut size={17}/></button></div></header>

      <main className="nx-main">
        {notice && <motion.div initial={{opacity:0,y:-8}} animate={{opacity:1,y:0}} className="nx-notice"><BadgeCheck size={16}/><span>{notice}</span><button onClick={()=>setNotice('')}><X size={14}/></button></motion.div>}
        {error && <div className="nx-error">{error}</div>}
        {loading ? <div className="nx-loading"><span/><p>Preparing your Northstar workspace</p></div> : <AnimatePresence mode="wait"><motion.div key={view} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-5}} transition={{duration:.18}}>

          {view==='Overview' && <>
            <section className="nx-welcome"><div><span className="nx-eyebrow">WELCOME BACK</span><h2>Good morning, {account?.name?.split(' ')[0]}.</h2><p>Here is the latest position across your Northstar account.</p></div><div className="nx-welcome-actions"><button className="nx-button secondary" onClick={()=>setView('Support')}><Headphones size={16}/>Support</button><button className="nx-button primary" onClick={()=>setView(hasAffiliate?'Affiliate':'Creator')}><ArrowUpRight size={16}/>Open workspace</button></div></section>

            {!hasAffiliate && <button className="nx-upgrade" onClick={()=>addProgram('AFFILIATE')}><Megaphone size={18}/><span><b>Add Affiliate workspace</b><small>Generate links and track commission activity.</small></span><ArrowRight size={17}/></button>}
            {!hasCreator && <button className="nx-upgrade" onClick={()=>addProgram('UGC')}><CircleDollarSign size={18}/><span><b>Add Creator workspace</b><small>Discover briefs and submit completed work.</small></span><ArrowRight size={17}/></button>}

            <section className="nx-financial-strip"><div className="nx-financial-primary"><div className="nx-financial-kicker"><span>AVAILABLE BALANCE</span><WalletCards size={18}/></div><strong>{money(overview?.wallet?.available)}</strong><small>Ready to withdraw</small><div className="nx-financial-actions"><button onClick={()=>setView('Deposit')}><ArrowDownLeft size={15}/>Deposit</button><button onClick={()=>setView('Withdraw')}><ArrowUpRight size={15}/>Withdraw</button></div></div><div className="nx-financial-ledger"><article><span>Pending balance</span><b>{money(overview?.wallet?.pending)}</b><small>Requests &amp; approvals</small></article><article><span>Affiliate earnings</span><b>{money(overview?.affiliate?.approved)}</b><small>{money(overview?.affiliate?.pending)} pending</small></article><article><span>Creator earnings</span><b>{money(overview?.creator?.earnings || 0)}</b><small>{overview?.creator?.approved || 0} approved submissions</small></article></div></section>

            <section className="nx-overview-grid"><article className="nx-panel nx-chart-panel"><div className="nx-panel-head"><div><span>PERFORMANCE</span><h3>Account activity</h3></div><div className="nx-filter">All time <ChevronDown size={13}/></div></div><div className="nx-chart"><div className="nx-chart-grid"/><div className="nx-bars">{(() => { const chart=overview?.financial?.chart || []; const max=Math.max(1,...chart.map(x=>Number(x.value||0))); return chart.map((point,index)=>{const height=max?Math.max(point.value?8:2,(Number(point.value)/max)*100):2; return <span key={index} style={{height:`${height}%`}}><i/></span>;}); })()}</div></div><div className="nx-chart-labels"><span>JAN</span><span>MAR</span><span>MAY</span><span>JUL</span><span>SEP</span><span>NOV</span></div></article>
              <article className="nx-panel nx-activity-panel"><div className="nx-panel-head"><div><span>RECENT ACTIVITY</span><h3>Latest updates</h3></div><button onClick={()=>setView('Notifications')}>View all</button></div><div className="nx-timeline">{activity.length?activity.slice(0,5).map((item,index)=><div className="nx-timeline-row" key={index}><span className="nx-timeline-dot"/><div><b>{item.title}</b><p>{item.message}</p><small>{dateText(item.date)}</small></div><Status value={item.status}/></div>):<div className="nx-empty"><Bell size={24}/><b>All quiet for now</b><p>Account updates will appear here as they happen.</p></div>}</div></article>
            </section>

            <section className="nx-bottom-grid"><article className="nx-panel"><div className="nx-panel-head"><div><span>QUICK ACTIONS</span><h3>Move forward</h3></div></div><div className="nx-actions-grid"><button onClick={()=>setView('Transactions')}><ArrowDownLeft size={19}/><span><b>Deposit</b><small>View payment history</small></span></button><button onClick={()=>copyText(`${window.location.origin}/join?ref=${account?.referralCode}`, 'Referral link copied.')}><Copy size={19}/><span><b>Copy referral</b><small>Share your invite link</small></span></button><button onClick={()=>setView('Opportunities')}><Search size={19}/><span><b>Explore</b><small>Find new opportunities</small></span></button><button onClick={()=>setView('Support')}><Headphones size={19}/><span><b>Get support</b><small>Talk to Northstar</small></span></button></div></article>
              <article className="nx-panel nx-referral-card"><div className="nx-panel-head"><div><span>REFERRAL NETWORK</span><h3>{overview?.affiliate?.referrals || 0} referrals</h3></div></div><div className="nx-referral-code"><div><small>YOUR CODE</small><b>{account?.referralCode}</b></div><button onClick={()=>copyText(`${window.location.origin}/join?ref=${account?.referralCode}`, 'Referral link copied.')}><Copy size={14}/>Copy link</button></div></article></section>
          </>}

          {(view==='Affiliate'||view==='Referrals') && <>
            <section className="nx-page-heading"><div><span>MY WORKSPACE</span><h2>{view==='Referrals'?'Referral management':'Affiliate performance'}</h2><p>Track your Northstar network and commission position.</p></div>{view==='Affiliate'&&<button className="nx-button primary" onClick={()=>copyText(`${window.location.origin}/join?ref=${account?.referralCode}`,'Referral link copied.')}><Copy size={16}/>Copy referral link</button>}</section>
            {hasAffiliate ? <><section className="nx-stat-grid compact"><article className="nx-stat"><div className="nx-stat-label"><span>Referrals</span></div><strong>{overview?.affiliate?.referrals || 0}</strong></article><article className="nx-stat"><div className="nx-stat-label"><span>Pending</span></div><strong>{money(overview?.affiliate?.pending)}</strong></article><article className="nx-stat"><div className="nx-stat-label"><span>Approved</span></div><strong>{money(overview?.affiliate?.approved)}</strong></article><article className="nx-stat"><div className="nx-stat-label"><span>Paid</span></div><strong>{money(overview?.affiliate?.paid)}</strong></article></section><article className="nx-panel nx-table-panel"><div className="nx-panel-head"><div><span>COMMISSION HISTORY</span><h3>Recorded commissions</h3></div></div>{overview?.affiliate?.commissions?.length?<table><thead><tr><th>Reference</th><th>Source</th><th>Date</th><th>Status</th><th>Amount</th></tr></thead><tbody>{overview.affiliate.commissions.map(row=><tr key={row._id}><td>{row.sourceReference}</td><td>{row.sourceType}</td><td>{dateText(row.createdAt)}</td><td><Status value={row.status}/></td><td><b>{money(row.amount)}</b></td></tr>)}</tbody></table>:<div className="nx-empty"><TrendingUp size={26}/><b>No commission history yet</b><p>Verified qualifying activity will appear here.</p></div>}</article></>:<div className="nx-empty nx-large"><Megaphone size={28}/><b>Affiliate access is not enabled</b><p>You can add the Affiliate workspace to this account.</p><button className="nx-button primary" onClick={()=>addProgram('AFFILIATE')}>Add workspace</button></div>}
          </>}

          {(view==='Creator'||view==='Opportunities') && <>
            <section className="nx-page-heading"><div><span>{view==='Creator'?'CREATOR WORKSPACE':'DISCOVER'}</span><h2>{view==='Creator'?'Creator management':'Brand opportunities'}</h2><p>Explore published briefs and manage submitted work.</p></div></section>
            {hasCreator?<><section className="nx-stat-grid compact"><article className="nx-stat"><div className="nx-stat-label"><span>Applications</span></div><strong>{overview?.creator?.applications || 0}</strong></article><article className="nx-stat"><div className="nx-stat-label"><span>Submitted</span></div><strong>{overview?.creator?.submitted || 0}</strong></article><article className="nx-stat"><div className="nx-stat-label"><span>Approved</span></div><strong>{overview?.creator?.approved || 0}</strong></article></section><section className="nx-opportunity-grid">{campaigns.length?campaigns.filter(c=>c.type==='UGC').map(campaign=><article className="nx-opportunity" key={campaign._id}><div className="nx-opportunity-brand">{campaign.brandName?.slice(0,1)}</div><span>{campaign.brandName}</span><h3>{campaign.title}</h3><p>{campaign.description}</p><div><b>{money(campaign.compensation)}</b><button onClick={async()=>{try{await apiRequest(`/campaigns/${campaign._id}/apply`,{method:'POST',body:JSON.stringify({message:'Interested in this campaign.'})});setNotice('Application submitted.');load();}catch(err){setNotice(err.message)}}}>Apply <ArrowRight size={14}/></button></div></article>):<div className="nx-empty nx-large"><CircleDollarSign size={28}/><b>No creator briefs published</b><p>New verified campaigns will appear here.</p></div>}</section></>:<div className="nx-empty nx-large"><CircleDollarSign size={28}/><b>Creator access is not enabled</b><p>Add the Creator workspace to manage campaigns and submissions.</p><button className="nx-button primary" onClick={()=>addProgram('UGC')}>Add workspace</button></div>}
          </>}

          {view==='Wallet' && <>
            <section className="nx-page-heading"><div><span>FINANCIAL CENTRE</span><h2>Wallet</h2><p>Manage verified balances and review payment requests.</p></div></section>
            <section className="nx-wallet-grid"><article className="nx-balance-card"><span>AVAILABLE BALANCE</span><strong>{money(overview?.wallet?.available)}</strong><p>Withdrawable funds</p></article><article className="nx-stat"><div className="nx-stat-label"><span>Pending balance</span></div><strong>{money(overview?.wallet?.pending)}</strong><small>Not yet available</small></article><article className="nx-stat"><div className="nx-stat-label"><span>Total deposits</span></div><strong>{money(overview?.financial?.deposits)}</strong><small>{deposits.length} requests</small></article></section>
            <section className="nx-financial-forms"><article className="nx-panel"><h3>Request withdrawal</h3><form onSubmit={submitWithdrawal}><label>Amount<input type="number" min="0.01" step="0.01" value={withdrawAmount} onChange={e=>setWithdrawAmount(e.target.value)} required/></label><label>Method<select value={withdrawMethod} onChange={e=>setWithdrawMethod(e.target.value)}><option>Bank transfer</option><option>Mobile money</option><option>PayPal</option></select></label><label>Payment details<input value={withdrawDetails} onChange={e=>setWithdrawDetails(e.target.value)} required/></label><button className="nx-button primary" type="submit">Submit request</button></form></article><article className="nx-panel"><h3>Submit deposit</h3><form onSubmit={submitDeposit}><label>Amount<input type="number" min="0.01" step="0.01" value={depositAmount} onChange={e=>setDepositAmount(e.target.value)} required/></label><label>Method<select value={depositMethod} onChange={e=>setDepositMethod(e.target.value)}><option>Bank transfer</option><option>Card</option><option>Mobile money</option></select></label><label>Payment reference<input value={depositReference} onChange={e=>setDepositReference(e.target.value)} required/></label><button className="nx-button secondary" type="submit">Submit for review</button></form></article></section>
            <article className="nx-panel nx-table-panel"><div className="nx-panel-head"><div><span>DEPOSIT HISTORY</span><h3>Recent requests</h3></div></div>{deposits.length?<table><thead><tr><th>Reference</th><th>Method</th><th>Date</th><th>Status</th><th>Amount</th></tr></thead><tbody>{deposits.map(row=><tr key={row._id}><td>{row.paymentReference}</td><td>{row.method}</td><td>{dateText(row.createdAt)}</td><td><Status value={row.status}/></td><td><b>{money(row.amount)}</b></td></tr>)}</tbody></table>:<div className="nx-empty"><CreditCard size={26}/><b>No deposit requests</b><p>Submitted deposits will appear here until reviewed.</p></div>}</article>
          </>}

          {view==='Notifications' && <><section className="nx-page-heading"><div><span>COMMUNICATION</span><h2>Notifications</h2><p>Account updates and Northstar announcements.</p></div><button className="nx-button secondary" onClick={async()=>{await Promise.all(notifications.map(n=>n.readAt?Promise.resolve():apiRequest(`/dashboard/notifications/${n._id}/read`,{method:'PATCH',body:'{}'})));await load();}}>Mark all read</button></section><article className="nx-panel"><div className="nx-notification-list">{notifications.length?notifications.map(item=><button key={item._id} className={item.readAt?'':'unread'} onClick={async()=>{await apiRequest(`/dashboard/notifications/${item._id}/read`,{method:'PATCH',body:'{}'});await load();}}><span className="nx-notification-icon"><Bell size={17}/></span><div><b>{item.title}</b><p>{item.message}</p><small>{dateText(item.createdAt)}</small></div>{!item.readAt&&<i/>}</button>):<div className="nx-empty nx-large"><Bell size={28}/><b>No notifications</b><p>You are all caught up.</p></div>}</div></article></>}

          {view==='Support' && <><section className="nx-page-heading"><div><span>HELP CENTRE</span><h2>Messages and support</h2><p>Send a request and track replies from the Northstar team.</p></div></section><section className="nx-support-layout"><article className="nx-panel nx-support-form"><h3>Start a conversation</h3><form onSubmit={submitSupport}><label>Subject<input value={supportSubject} onChange={e=>setSupportSubject(e.target.value)} placeholder="How can we help?"/></label><label>Message<textarea value={supportText} onChange={e=>setSupportText(e.target.value)} placeholder="Describe your question or issue…"/></label><button className="nx-button primary" type="submit">Send message <ArrowRight size={15}/></button></form></article><article className="nx-panel"><div className="nx-panel-head"><div><span>YOUR CONVERSATIONS</span><h3>Support history</h3></div></div><div className="nx-ticket-list">{tickets.length?tickets.map(ticket=><div className="nx-ticket" key={ticket._id}><div><b>{ticket.subject}</b><small>{dateText(ticket.createdAt)}</small></div><Status value={ticket.status}/><p>{ticket.replies?.at(-1)?.message}</p></div>):<div className="nx-empty"><MessageSquareText size={26}/><b>No support conversations</b><p>Your conversations with the team will appear here.</p></div>}</div></article></section></>}

          {view==='Profile' && <ProfileView account={account} apiRequest={apiRequest} setNotice={setNotice} />}
        </motion.div></AnimatePresence>}
      </main>
    </div>

    <button className="nx-support-fab" onClick={()=>setSupportOpen(!supportOpen)} aria-label="Open customer support"><Headphones size={21}/></button>
    <AnimatePresence>{supportOpen&&<motion.aside className="nx-support-popover" initial={{opacity:0,y:18,scale:.96}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:18,scale:.96}}><div className="nx-support-popover-head"><div><span>NORTHSTAR CARE</span><b>How can we help?</b></div><button onClick={()=>setSupportOpen(false)}><X size={16}/></button></div><p>Ask about account access, payments or workspace activity. Your message is saved to Northstar support.</p><button className="nx-button primary" onClick={()=>{setSupportOpen(false);setView('Support')}}>Open support <ArrowRight size={15}/></button></motion.aside>}</AnimatePresence>
  </div>;
}

function ProfileView({ account, apiRequest, setNotice }) {
  const [form,setForm]=useState({name:account?.name||'',country:account?.country||'',experience:account?.experience||'',social:account?.social||''});
  const save=async event=>{event.preventDefault();try{await apiRequest('/dashboard/profile',{method:'PATCH',body:JSON.stringify(form)});setNotice('Profile updated successfully.');window.location.reload();}catch(err){setNotice(err.message)}};
  return <><section className="nx-page-heading"><div><span>ACCOUNT MANAGEMENT</span><h2>Profile and settings</h2><p>Manage the information associated with your Northstar account.</p></div></section><section className="nx-profile-layout"><article className="nx-panel nx-profile-card"><div className="nx-profile-avatar">{account?.name?.charAt(0)?.toUpperCase()}</div><h3>{account?.name}</h3><p>{account?.email}</p><Status value={account?.status}/><dl><div><dt>Member since</dt><dd>{dateText(account?.createdAt)}</dd></div><div><dt>Referral ID</dt><dd>{account?.referralCode}</dd></div><div><dt>Workspaces</dt><dd>{account?.programs?.join(' · ')}</dd></div></dl></article><article className="nx-panel nx-profile-form"><h3>Personal information</h3><form onSubmit={save}><label>Full name<input value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>Country<input value={form.country} onChange={e=>setForm({...form,country:e.target.value})}/></label><label>Experience<select value={form.experience} onChange={e=>setForm({...form,experience:e.target.value})}><option>Just getting started</option><option>Some experience</option><option>Experienced</option></select></label><label>Social or portfolio<input value={form.social} onChange={e=>setForm({...form,social:e.target.value})}/></label><button className="nx-button primary" type="submit">Save changes <ArrowRight size={15}/></button></form></article></section></>;
}
