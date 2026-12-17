import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Bell, Check, CircleDollarSign, Copy, LayoutDashboard, LogOut, Megaphone, Settings, WalletCards } from 'lucide-react';
import { useAuth } from './auth.jsx';

const money = value => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(value || 0));

export default function Dashboard() {
  const { account, apiRequest, logout } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState(account?.programs?.includes('UGC') ? 'UGC' : 'Affiliate');
  const [data, setData] = useState(null);
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const [overview, market] = await Promise.all([
        apiRequest('/dashboard/overview'),
        apiRequest(`/campaigns?type=${mode === 'Creator' ? 'UGC' : 'AFFILIATE'}`),
      ]);
      setData(overview);
      setCampaigns(market.campaigns || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [mode]);

  const addProgram = async program => {
    try {
      const programs = [...new Set([...(account?.programs || []), program])];
      await apiRequest('/dashboard/programs', { method: 'PATCH', body: JSON.stringify({ programs }) });
      setNotice(`${program === 'UGC' ? 'Creator' : 'Affiliate'} workspace added.`);
      window.location.reload();
    } catch (err) { setNotice(err.message); }
  };

  const joinOrApply = async campaign => {
    try {
      if (campaign.type === 'AFFILIATE') {
        const result = await apiRequest(`/campaigns/${campaign._id}/join`, { method: 'POST', body: '{}' });
        await navigator.clipboard?.writeText(result.trackingLink);
        setNotice('Campaign tracking link copied to clipboard.');
      } else {
        await apiRequest(`/campaigns/${campaign._id}/apply`, { method: 'POST', body: JSON.stringify({ message: 'Interested in this campaign.' }) });
        setNotice('Creator application submitted.');
      }
      load();
    } catch (err) { setNotice(err.message); }
  };

  const signOut = async () => { await logout(); navigate('/'); };

  const programs = account?.programs || [];
  const hasAffiliate = programs.includes('AFFILIATE');
  const hasCreator = programs.includes('UGC');
  const dashboardMode = mode === 'Creator' ? 'UGC' : mode;

  return <div className="member-dashboard">
    <aside className="member-sidebar">
      <div className="member-brand"><span>N</span><b>Northstar</b></div>
      <nav>
        <button className="active"><LayoutDashboard size={17}/>Overview</button>
        {hasAffiliate && <button onClick={() => setMode('Affiliate')}><Megaphone size={17}/>Affiliate</button>}
        {hasCreator && <button onClick={() => setMode('Creator')}><CircleDollarSign size={17}/>Creator</button>}
        <button onClick={() => document.querySelector('#wallet')?.scrollIntoView({ behavior: 'smooth' })}><WalletCards size={17}/>Wallet</button>
      </nav>
      <button className="member-signout" onClick={signOut}><LogOut size={16}/>Sign out</button>
    </aside>

    <main className="member-main">
      <header className="member-header"><div><span>YOUR NORTHSTAR</span><h1>Good morning, {account?.name?.split(' ')[0] || 'there'} <i>✳</i></h1></div><div className="member-actions"><button aria-label="Notifications"><Bell size={17}/></button><div className="member-avatar">{account?.name?.slice(0,1)?.toUpperCase() || 'N'}</div></div></header>

      {notice && <div className="member-notice"><Check size={16}/>{notice}<button onClick={() => setNotice('')}>×</button></div>}
      {error && <div className="member-error" role="alert">{error}</div>}

      {loading ? <div className="member-loading">Loading your workspace…</div> : data && <>
        {!hasAffiliate && <div className="program-callout"><div><b>Add Affiliate Marketing</b><p>Join campaigns and track real referral performance.</p></div><button onClick={() => addProgram('AFFILIATE')}>Add workspace <ArrowRight size={15}/></button></div>}
        {!hasCreator && <div className="program-callout"><div><b>Add UGC Creator</b><p>Apply to briefs and submit creator work.</p></div><button onClick={() => addProgram('UGC')}>Add workspace <ArrowRight size={15}/></button></div>}

        <div className="workspace-switch"><span>WORKSPACE</span><div><button className={dashboardMode === 'AFFILIATE' ? 'active' : ''} onClick={() => setMode('Affiliate')}>Affiliate</button><button className={dashboardMode === 'UGC' ? 'active' : ''} onClick={() => setMode('Creator')}>Creator</button></div></div>

        <section className="member-stats">
          <article><span>Available balance</span><b>{money(data.wallet?.available)}</b><small>{data.wallet?.currency || 'USD'}</small></article>
          <article><span>Pending balance</span><b>{money(data.wallet?.pending)}</b><small>Not yet withdrawable</small></article>
          <article><span>{dashboardMode === 'AFFILIATE' ? 'Approved commissions' : 'Approved submissions'}</span><b>{dashboardMode === 'AFFILIATE' ? money(data.affiliate?.approved) : data.creator?.approved}</b><small>{dashboardMode === 'AFFILIATE' ? 'Affiliate earnings' : 'Creator work'}</small></article>
          <article><span>{dashboardMode === 'AFFILIATE' ? 'Referral count' : 'Applications'}</span><b>{dashboardMode === 'AFFILIATE' ? data.affiliate?.referrals : data.creator?.applications}</b><small>Live account activity</small></article>
        </section>

        <section className="member-grid">
          <article className="market-panel"><div className="panel-title"><div><span>{dashboardMode === 'AFFILIATE' ? 'AFFILIATE MARKETPLACE' : 'CREATOR MARKETPLACE'}</span><h2>Available opportunities</h2></div></div>
            {campaigns.length ? <div className="live-campaigns">{campaigns.map(campaign => <div className="live-campaign" key={campaign._id}><div><span>{campaign.brandName}</span><h3>{campaign.title}</h3><p>{campaign.description}</p></div><div className="campaign-action"><b>{campaign.type === 'AFFILIATE' ? `${campaign.commissionRate}%` : money(campaign.compensation)}</b><button onClick={() => joinOrApply(campaign)}>{campaign.type === 'AFFILIATE' ? 'Join' : 'Apply'} <ArrowRight size={14}/></button></div></div>)}</div> : <div className="member-empty">No published {dashboardMode === 'AFFILIATE' ? 'affiliate campaigns' : 'creator briefs'} yet.</div>}
          </article>

          <aside id="wallet" className="activity-panel"><div className="panel-title"><div><span>ACCOUNT ACTIVITY</span><h2>Recent transactions</h2></div></div>{data.transactions?.length ? data.transactions.map(transaction => <div className="activity-row" key={transaction._id}><div><b>{transaction.type.replaceAll('_',' ').toLowerCase()}</b><small>{new Date(transaction.createdAt).toLocaleDateString()}</small></div><strong>{money(transaction.amount)}</strong></div>) : <div className="member-empty">No transactions yet.</div>}<div className="referral-box"><span>YOUR REFERRAL ID</span><b>{account?.referralCode}</b><button onClick={async () => { await navigator.clipboard?.writeText(account?.referralCode || ''); setNotice('Referral ID copied.'); }}><Copy size={14}/>Copy</button></div></aside>
        </section>
      </>}
    </main>
  </div>;
}
