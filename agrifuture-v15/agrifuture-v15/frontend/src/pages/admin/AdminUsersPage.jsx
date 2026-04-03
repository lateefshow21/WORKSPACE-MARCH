import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, DataCard, KPICard, Modal, Tabs } from '../../components/ui/index.jsx';

const ROLE_META = { farmer:{color:'green',icon:'👨‍🌾'}, buyer:{color:'blue',icon:'🛍️'}, transporter:{color:'amber',icon:'🚛'}, admin:{color:'purple',icon:'🔑'} };
const STATUS_META = { active:{color:'green',label:'Active'}, suspended:{color:'red',label:'Suspended'}, pending_verification:{color:'amber',label:'Pending'}, inactive:{color:'gray',label:'Inactive'} };

const DEMO = [
  { _id:'u1', name:'Emeka Agrifuture', email:'farmer@demo.ng', role:'farmer', status:'active', isEmailVerified:true, createdAt:'2023-09-01', lastLogin:'2023-10-15T09:00Z', farmerProfile:{farmName:'Agrifuture Farm',farmLocation:'Nasarawa',farmSize:24,rating:4.9,totalReviews:14,totalProducts:4,verified:true}, phone:'0801234000' },
  { _id:'u2', name:'FoodMart Procurement', email:'buyer@demo.ng', role:'buyer', status:'active', isEmailVerified:true, createdAt:'2023-08-15', lastLogin:'2023-10-15T11:00Z', buyerProfile:{companyName:'FoodMart PLC',companyType:'retailer',verified:true,totalOrders:23}, phone:'014411000' },
  { _id:'u3', name:'ABC Haulage Demo', email:'transporter@demo.ng', role:'transporter', status:'active', isEmailVerified:true, createdAt:'2023-07-20', lastLogin:'2023-10-15T08:00Z', transporterProfile:{companyName:'ABC Haulage Ltd',totalVehicles:8,rating:4.8,totalDeliveries:842,verified:true}, phone:'0804411000' },
  { _id:'u4', name:'SpiceWorld Buyer', email:'spice@world.ng', role:'buyer', status:'pending_verification', isEmailVerified:false, createdAt:'2023-10-14', lastLogin:null, buyerProfile:{companyName:'SpiceWorld Export Ltd',companyType:'exporter',verified:false,totalOrders:0}, phone:'018001234' },
  { _id:'u5', name:'Plateau Veg Farmer', email:'veg@plateau.ng', role:'farmer', status:'active', isEmailVerified:true, createdAt:'2023-06-10', lastLogin:'2023-10-14T15:00Z', farmerProfile:{farmName:'Plateau Veg Farm',farmLocation:'Plateau',farmSize:12,rating:4.7,totalReviews:9,totalProducts:3,verified:true}, phone:'0803456000' },
  { _id:'u6', name:'Kola Express Logistics', email:'kola@express.ng', role:'transporter', status:'suspended', isEmailVerified:true, createdAt:'2023-05-01', lastLogin:'2023-10-10T09:00Z', transporterProfile:{companyName:'Kola Express',totalVehicles:2,rating:3.2,totalDeliveries:41,verified:false}, suspendReason:'Multiple late deliveries — 3 complaints in 30 days' },
];

export default function AdminUsersPage() {
  const { toast } = useToast();
  const [users, setUsers] = useState(DEMO);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selected, setSelected] = useState(null);
  const [suspendModal, setSuspendModal] = useState(null);
  const [suspendReason, setSuspendReason] = useState('');
  const [acting, setActing] = useState(false);

  const filtered = users.filter(u => {
    const mr = roleFilter==='all'||u.role===roleFilter;
    const ms = statusFilter==='all'||u.status===statusFilter;
    const mq = !search||u.name.toLowerCase().includes(search.toLowerCase())||u.email.toLowerCase().includes(search.toLowerCase())||u[`${u.role}Profile`]?.companyName?.toLowerCase().includes(search.toLowerCase());
    return mr&&ms&&mq;
  });

  const doVerify = async (u) => {
    setActing(true);
    await new Promise(r=>setTimeout(r,400));
    setActing(false);
    setUsers(p=>p.map(x=>x._id===u._id?{...x,status:'active',isEmailVerified:true,[`${u.role}Profile`]:{...x[`${u.role}Profile`],verified:true}}:x));
    toast.success(`✅ ${u.name} verified and activated!`);
    setSelected(null);
  };

  const doSuspend = async () => {
    if(!suspendModal) return;
    setActing(true);
    await new Promise(r=>setTimeout(r,400));
    setActing(false);
    setUsers(p=>p.map(x=>x._id===suspendModal._id?{...x,status:'suspended',suspendReason}:x));
    toast.warning(`⚠️ ${suspendModal.name} suspended.`);
    setSuspendModal(null); setSuspendReason('');
  };

  const doUnsuspend = async (u) => {
    setUsers(p=>p.map(x=>x._id===u._id?{...x,status:'active',suspendReason:''}:x));
    toast.success(`${u.name} unsuspended.`);
    setSelected(null);
  };

  const counts = { all:users.length, farmer:users.filter(u=>u.role==='farmer').length, buyer:users.filter(u=>u.role==='buyer').length, transporter:users.filter(u=>u.role==='transporter').length };
  const pending = users.filter(u=>u.status==='pending_verification').length;

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">👥 Users</h1><p className="text-sm text-[rgb(var(--c-muted))]">Manage all platform users · Verify, suspend, inspect</p></div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <KPICard title="Total Users" value={users.length} icon="👥" color="blue"/>
        <KPICard title="Farmers" value={counts.farmer} icon="👨‍🌾" color="green"/>
        <KPICard title="Buyers" value={counts.buyer} icon="🛍️" color="teal"/>
        <KPICard title="Transporters" value={counts.transporter} icon="🚛" color="amber"/>
        <KPICard title="Pending KYC" value={pending} icon="⏳" color="red" subtitle="Action needed"/>
      </div>

      {/* Pending KYC banner */}
      {pending>0&&(
        <div className="bg-amber-50 dark:bg-amber-900/10 border-2 border-amber-300 dark:border-amber-700 rounded-2xl p-4">
          <p className="font-extrabold text-amber-700">⏳ {pending} User(s) Awaiting KYC Verification</p>
          <p className="text-sm text-amber-600">Review and approve new user registrations to enable trading.</p>
        </div>
      )}

      {/* Filters */}
      <div className="flex gap-3 flex-wrap items-center">
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="🔍 Search by name, email, company…" className="flex-1 min-w-40 px-3 py-2 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-surface))] focus:outline-none"/>
        <div className="flex gap-1.5">
          {['all','farmer','buyer','transporter'].map(r=>(
            <button key={r} onClick={()=>setRoleFilter(r)} className={`px-3 py-2 text-xs font-bold rounded-xl capitalize transition ${roleFilter===r?'bg-purple-600 text-white':'border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>{r}</button>
          ))}
        </div>
        <div className="flex gap-1.5">
          {['all','active','pending_verification','suspended'].map(s=>(
            <button key={s} onClick={()=>setStatusFilter(s)} className={`px-3 py-2 text-xs font-bold rounded-xl transition ${statusFilter===s?'bg-gray-700 text-white':'border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>{s.replace(/_/g,' ')}</button>
          ))}
        </div>
      </div>

      <DataCard>
        <div className="space-y-2">
          {filtered.map(u=>{
            const rm = ROLE_META[u.role];
            const sm = STATUS_META[u.status]||STATUS_META.inactive;
            const profile = u[`${u.role}Profile`];
            return (
            <div key={u._id} className={`flex items-center gap-3 p-3 rounded-xl hover:bg-[rgb(var(--c-bg))] transition border border-transparent hover:border-[rgb(var(--c-border))] cursor-pointer ${u.status==='pending_verification'?'bg-amber-50/50 dark:bg-amber-900/5':''}`} onClick={()=>setSelected(u)}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 ${u.role==='farmer'?'bg-green-100 dark:bg-green-900/20':u.role==='buyer'?'bg-blue-100 dark:bg-blue-900/20':u.role==='transporter'?'bg-amber-100 dark:bg-amber-900/20':'bg-purple-100 dark:bg-purple-900/20'}`}>{rm.icon}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-extrabold text-sm">{u.name}</p>
                  <Badge color={rm.color} size="xs" className="capitalize">{u.role}</Badge>
                  <Badge color={sm.color} dot size="xs">{sm.label}</Badge>
                  {!u.isEmailVerified&&<Badge color="red" size="xs">Unverified Email</Badge>}
                </div>
                <p className="text-[10px] text-[rgb(var(--c-muted))]">{u.email} · {profile?.companyName||profile?.farmName||'—'} · Joined {new Date(u.createdAt).toLocaleDateString()}</p>
              </div>
              <div className="flex gap-2 shrink-0" onClick={e=>e.stopPropagation()}>
                {u.status==='pending_verification'&&<button onClick={()=>doVerify(u)} className="px-3 py-1.5 text-[10px] font-bold bg-green-600 text-white rounded-xl hover:bg-green-700">✅ Verify</button>}
                {u.status==='active'&&<button onClick={()=>setSuspendModal(u)} className="px-3 py-1.5 text-[10px] font-bold bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/20 rounded-xl">Suspend</button>}
                {u.status==='suspended'&&<button onClick={()=>doUnsuspend(u)} className="px-3 py-1.5 text-[10px] font-bold bg-green-50 text-green-700 hover:bg-green-100 dark:bg-green-900/20 rounded-xl">Unsuspend</button>}
              </div>
            </div>
            );
          })}
        </div>
      </DataCard>

      {/* ── User Detail Modal ── */}
      <Modal isOpen={!!selected} onClose={()=>setSelected(null)} title={selected?.name||''} size="lg">
        {selected&&(
          <div className="space-y-4">
            <div className="flex gap-2 flex-wrap">
              <Badge color={ROLE_META[selected.role]?.color||'gray'} className="capitalize">{ROLE_META[selected.role]?.icon} {selected.role}</Badge>
              <Badge color={STATUS_META[selected.status]?.color||'gray'} dot>{STATUS_META[selected.status]?.label||selected.status}</Badge>
              {selected.isEmailVerified&&<Badge color="green" size="sm">✉️ Email Verified</Badge>}
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[['Email',selected.email],['Phone',selected.phone||'—'],['Joined',new Date(selected.createdAt).toLocaleDateString()],['Last Login',selected.lastLogin?new Date(selected.lastLogin).toLocaleString():'Never'],
                ...(selected.farmerProfile?[['Farm',selected.farmerProfile.farmName],['Location',selected.farmerProfile.farmLocation],['Farm Size',`${selected.farmerProfile.farmSize} ha`],['Rating',`${selected.farmerProfile.rating}★ (${selected.farmerProfile.totalReviews} reviews)`],['Products',selected.farmerProfile.totalProducts]]:[]),
                ...(selected.buyerProfile?[['Company',selected.buyerProfile.companyName],['Type',selected.buyerProfile.companyType],['Orders',selected.buyerProfile.totalOrders]]:[]),
                ...(selected.transporterProfile?[['Company',selected.transporterProfile.companyName],['Vehicles',selected.transporterProfile.totalVehicles],['Deliveries',selected.transporterProfile.totalDeliveries],['Rating',`${selected.transporterProfile.rating}★`]]:[]),
              ].map(([k,v])=>(
                <div key={k} className="bg-[rgb(var(--c-bg))] rounded-xl p-2.5"><p className="text-[9px] text-[rgb(var(--c-muted))] uppercase mb-0.5">{k}</p><p className="font-bold capitalize">{v||'—'}</p></div>
              ))}
            </div>
            {selected.suspendReason&&<div className="bg-red-50 dark:bg-red-900/10 border border-red-200 rounded-xl p-3 text-sm"><p className="font-bold text-red-700 mb-1">⚠️ Suspend Reason</p><p className="text-red-600">{selected.suspendReason}</p></div>}
            <div className="flex gap-2 flex-wrap">
              {selected.status==='pending_verification'&&<Button onClick={()=>{setSelected(null);doVerify(selected);}} loading={acting}>✅ Verify & Activate</Button>}
              {selected.status==='active'&&<Button variant="danger" onClick={()=>{setSelected(null);setSuspendModal(selected);}}>⚠️ Suspend User</Button>}
              {selected.status==='suspended'&&<Button onClick={()=>doUnsuspend(selected)}>✅ Unsuspend</Button>}
            </div>
          </div>
        )}
      </Modal>

      {/* Suspend Modal */}
      <Modal isOpen={!!suspendModal} onClose={()=>setSuspendModal(null)} title={`Suspend ${suspendModal?.name}?`} size="sm"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setSuspendModal(null)}>Cancel</Button><Button variant="danger" onClick={doSuspend} loading={acting}>⚠️ Suspend User</Button></div>}>
        <div className="space-y-3">
          <p className="text-sm text-[rgb(var(--c-muted))]">This user will lose access to the platform immediately.</p>
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">Reason for Suspension *</label>
          <textarea value={suspendReason} onChange={e=>setSuspendReason(e.target.value)} rows={3} placeholder="Describe why this user is being suspended…" className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none resize-none"/></div>
        </div>
      </Modal>
    </div>
  );
}
