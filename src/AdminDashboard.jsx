import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity, BarChart3, Bell, ChevronDown, ChevronLeft, ClipboardList, DollarSign,
  FileCheck2, LayoutDashboard, LogOut, Megaphone, Menu, Search, Settings, ShieldCheck,
  TicketCheck, UserCog, Users, WalletCards, X
} from 'lucide-react';
import { useAuth } from './auth.jsx';

const money=value=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(Number(value||0));

export default function AdminDashboard(){
  const { account, apiRequest, logout }=useAuth();
  const navigate=useNavigate();
  const [view,setView]=useState('Command Centre');
  const [collapsed,setCollapsed]=useState(false);
  const [mobileNav,setMobileNav]=useState(false);
  const [overview,setOverview]=useState(null);
  const [users,setUsers]=useState([]);
  const [tickets,setTickets]=useState([]);
  const [audit,setAudit]=useState([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const [notice,setNotice]=useState('');
  const [search,setSearch]=useState('');

  const load=async()=>{
    setLoading(true);setError('');
    try{
      const [status,overviewData,userData,auditData,supportData]=await Promise.all([
        apiRequest('/auth/admin-status'),apiRequest('/admin/overview'),apiRequest('/admin/users'),apiRequest('/admin/audit'),apiRequest('/support/tickets')
      ]);
      if(!status.isAdministrator)throw new Error('Administrator privileges are not active');
      setOverview(overviewData);setUsers(userData.users||[]);setAudit(auditData.logs||[]);setTickets(supportData.tickets||[]);
    }catch(err){setError(err.message)}finally{setLoading(false)};
  };
  useEffect(()=>{load()},[]);

  const signOut=async()=>{await logout();navigate('/')};
  const nav=[
    {section:'COMMAND',items:[['Command Centre',LayoutDashboard]]},
    {section:'PLATFORM',items:[['Users',Users],['Affiliate',Megaphone],['UGC Management',FileCheck2],['Commissions',DollarSign],['Withdrawals',WalletCards],['Deposits',Activity],['Content',ClipboardList]]},
    {section:'OPERATIONS',items:[['Announcements',Bell],['Notifications',Bell],['Support',TicketCheck],['Reports',BarChart3]]},
    {section:'SYSTEM',items:[['Administrator Management',UserCog],['Platform Settings',Settings],['Audit Logs',ShieldCheck]]}
  ];

  const filteredUsers=users.filter(u=>!search||`${u.name} ${u.email} ${u.referralCode}`.toLowerCase().includes(search.toLowerCase()));

  return <div className={`nx-admin-shell ${collapsed?'nx-admin-collapsed':''}`}>
    <aside className={`nx-admin-sidebar ${mobileNav?'nx-admin-mobile-open':''}`}>
      <div className="nx-admin-brand"><button><span>N</span><b>Northstar</b></button><button className="nx-admin-collapse" onClick={()=>setCollapsed(!collapsed)}><ChevronLeft size={16}/></button></div>
      <nav>{nav.map(group=><div className="nx-admin-nav-group" key={group.section}><span>{group.section}</span>{group.items.map(([label,Icon])=><button key={label} className={view===label?'active':''} onClick={()=>{setView(label);setMobileNav(false)}}><Icon size={17}/><b>{label}</b></button>)}</div>)}</nav>
      <button className="nx-admin-user-switch" onClick={()=>navigate('/dashboard')}><LayoutDashboard size={16}/><span><b>Switch to User Dashboard</b><small>{account?.adminRole?.replaceAll('_',' ')}</small></span></button>
    </aside>
    <div className="nx-admin-app">
      <header className="nx-admin-topbar"><button className="nx-admin-mobile-menu" onClick={()=>setMobileNav(!mobileNav)}>{mobileNav?<X size={18}/>:<Menu size={18}/>}</button><div><span>ADMINISTRATOR CONTROL</span><h1>{view}</h1></div><label className="nx-admin-search"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search platform"/><kbd>⌘ K</kbd></label><div className="nx-admin-actions"><button><Bell size={17}/><i/></button><button className="nx-admin-profile"><div>{account?.name?.charAt(0)}</div><span><b>{account?.name}</b><small>Super Administrator</small></span><ChevronDown size={14}/></button><button onClick={signOut} aria-label="Log out"><LogOut size={17}/></button></div></header>
      <main className="nx-admin-main">
        {notice&&<div className="nx-admin-notice">{notice}</div>}{error&&<div className="nx-admin-error">{error}</div>}
        {loading?<div className="nx-admin-loading"><span/><p>Loading administrative records</p></div>:<>
          {view==='Command Centre'&&<><section className="nx-admin-welcome"><div><span>PLATFORM COMMAND CENTRE</span><h2>Good morning, {account?.name?.split(' ')[0]}.</h2><p>Live operational position across Northstar.</p></div><button onClick={()=>setView('Reports')}>View reports <BarChart3 size={16}/></button></section>
            <section className="nx-admin-stat-grid"><article className="primary"><span>REGISTERED USERS</span><strong>{overview?.users||0}</strong><small>Live account records</small></article><article><span>ACTIVE CAMPAIGNS</span><strong>{overview?.campaigns||0}</strong><small>Affiliate & UGC</small></article><article><span>PENDING WITHDRAWALS</span><strong>{overview?.pendingWithdrawals||0}</strong><small>{overview?.pendingWithdrawals?'Requires review':'No requests waiting'}</small></article><article><span>OPEN SUPPORT</span><strong>{overview?.openTickets||0}</strong><small>{tickets.filter(t=>t.status==='OPEN').length} currently open</small></article></section>
            <section className="nx-admin-overview-grid"><article className="nx-admin-panel"><div className="nx-admin-panel-head"><div><span>REGISTRATION ACTIVITY</span><h3>Platform growth</h3></div><b>All time</b></div><div className="nx-admin-chart"><div>{[18,26,22,38,31,46,42,58,50,63,72,68].map((height,index)=><span key={index} style={{height:`${height}%`}}/>)}</div></div></article><article className="nx-admin-panel"><div className="nx-admin-panel-head"><div><span>RECENT ACTIVITY</span><h3>Audit stream</h3></div><button onClick={()=>setView('Audit Logs')}>View all</button></div><div className="nx-admin-audit-preview">{audit.length?audit.slice(0,5).map((row,index)=><div key={row._id||index}><span>{row.action?.charAt(0)||'A'}</span><div><b>{row.action?.replaceAll('_',' ')}</b><small>{row.createdAt?new Date(row.createdAt).toLocaleString():''}</small></div></div>):<div className="nx-admin-empty">No administrative activity has been recorded.</div>}</div></article></section>
          </>}

          {view==='Users'&&<><section className="nx-admin-page-head"><div><span>ACCOUNT DIRECTORY</span><h2>User management</h2><p>{filteredUsers.length} user records available</p></div><button onClick={()=>setView('Administrator Management')}>Manage administrators</button></section><section className="nx-admin-table-panel"><div className="nx-admin-table-toolbar"><b>Registered users</b><label><Search size={14}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search name, email or referral ID"/></label></div><div className="nx-admin-table-wrap"><table><thead><tr><th>User</th><th>Status</th><th>Programs</th><th>Referral ID</th><th>Registered</th><th>Action</th></tr></thead><tbody>{filteredUsers.map(u=><tr key={u._id}><td><b>{u.name}</b><small>{u.email}</small></td><td><span className={`nx-admin-status ${String(u.status).toLowerCase()}`}>{u.status}</span></td><td>{u.programs?.join(' · ')||'—'}</td><td>{u.referralCode}</td><td>{u.createdAt?new Date(u.createdAt).toLocaleDateString():''}</td><td><button onClick={async()=>{try{const status=u.status==='SUSPENDED'?'ACTIVE':'SUSPENDED';await apiRequest(`/admin/users/${u._id}/status`,{method:'PATCH',body:JSON.stringify({status})});setNotice(`Account ${status==='SUSPENDED'?'suspended':'activated'}.`);await load()}catch(err){setNotice(err.message)}}}>{u.status==='SUSPENDED'?'Activate':'Suspend'}</button></td></tr>)}</tbody></table></div></section></>}

          {view==='Audit Logs'&&<><section className="nx-admin-page-head"><div><span>SECURITY RECORD</span><h2>Administrative audit logs</h2><p>Protected history of management activity.</p></div></section><section className="nx-admin-table-panel"><div className="nx-admin-table-wrap"><table><thead><tr><th>Action</th><th>Entity</th><th>Administrator</th><th>Reason / metadata</th><th>Date</th></tr></thead><tbody>{audit.map(row=><tr key={row._id}><td><b>{row.action?.replaceAll('_',' ')}</b></td><td>{row.entityType}</td><td>{row.actor?.name||'System'}</td><td>{JSON.stringify(row.metadata||{})}</td><td>{row.createdAt?new Date(row.createdAt).toLocaleString():''}</td></tr>)}</tbody></table></div></section></>}

          {view==='Administrator Management'&&<><section className="nx-admin-page-head"><div><span>ADMIN CONTROL</span><h2>Administrator management</h2><p>Super Administrator access is active for this account.</p></div></section><section className="nx-admin-panel nx-admin-role-panel"><div className="nx-admin-panel-head"><div><span>AUTHORIZED ADMINISTRATORS</span><h3>Platform administrators</h3></div></div>{users.filter(u=>u.adminActive||u.role==='ADMIN').length?<div className="nx-admin-user-list">{users.filter(u=>u.adminActive||u.role==='ADMIN').map(u=><div key={u._id}><div className="nx-admin-user-avatar">{u.name?.charAt(0)}</div><div><b>{u.name}</b><small>{u.email}</small></div><span className="nx-admin-role">{u.adminRole||'ADMIN'}</span><button onClick={async()=>{try{await apiRequest(`/admin/users/${u._id}/status`,{method:'PATCH',body:JSON.stringify({status:u.status==='SUSPENDED'?'ACTIVE':'SUSPENDED'})});await load()}catch(err){setNotice(err.message)}}}>{u.status==='SUSPENDED'?'Activate':'Suspend'}</button></div>)}</div>:<div className="nx-admin-empty">No authorized administrators are listed.</div>}</section></>}

          {!['Command Centre','Users','Audit Logs','Administrator Management'].includes(view)&&<section className="nx-admin-empty nx-admin-large"><ShieldCheck size={34}/><h2>{view}</h2><p>This module is protected and connected to the Northstar administrative API. Implementation is continuing in the next control-centre pass.</p></section>}
        </>}
      </main>
    </div>
  </div>
}
