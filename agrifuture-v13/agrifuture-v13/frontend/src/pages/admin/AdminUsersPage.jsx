import { useState } from 'react';
import { Badge, Button, DataCard, KPICard, DataTable, Tabs } from '../../components/ui/index.jsx';
import { useToast } from '../../context/ToastContext.jsx';

const USERS = [
  {id:'U-001',name:'Emeka Okafor',email:'emeka@farm.ng',role:'farmer',status:'pending_verification',joined:'Oct 14',phone:'080-2411-XXXX',location:'Nasarawa',profile:'Emeka's Farm — 12 ha'},
  {id:'U-002',name:'FoodMart Superstores',email:'procurement@foodmart.ng',role:'buyer',status:'active',joined:'Jan 8',phone:'014-411-XXXX',location:'Abuja',profile:'Retailer — Wholesale'},
  {id:'U-003',name:'ABC Haulage Ltd',email:'dispatch@abc-haulage.ng',role:'transporter',status:'active',joined:'Mar 1',phone:'080-8411-XXXX',location:'Abuja',profile:'Fleet: 8 trucks'},
  {id:'U-004',name:'Grace Transport Co.',email:'grace@transport.ng',role:'transporter',status:'pending_verification',joined:'Oct 12',phone:'081-2408-XXXX',location:'Lagos',profile:'Owner-driver: 2 vehicles'},
  {id:'U-005',name:'Kano Wholesale Ltd',email:'kano@wholesale.ng',role:'buyer',status:'pending_verification',joined:'Oct 10',phone:'064-411-XXXX',location:'Kano',profile:'Wholesaler — Bulk'},
  {id:'U-006',name:'Admin Fatima',email:'fatima@agrifuture.ng',role:'admin',status:'active',joined:'Jan 1',phone:'070-0000-0001',location:'Abuja',profile:'Operations Admin'},
];

const RC = {farmer:'green',buyer:'blue',transporter:'amber',admin:'purple'};
const SC = {active:'green',pending_verification:'amber',suspended:'red',inactive:'gray'};

export default function AdminUsersPage() {
  const { toast } = useToast();
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = USERS
    .filter(u => tab==='all' || u.role===tab || (tab==='pending' && u.status==='pending_verification'))
    .filter(u => !search || u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()));

  const verify  = (u) => toast({type:'success',title:`✅ ${u.name} verified — they've been notified`});
  const suspend = (u) => toast({type:'warning',title:`🔴 ${u.name} suspended`});
  const del     = (u) => toast({type:'error',title:`🗑️ ${u.name} soft-deleted`});

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-black">👥 User Management</h1><p className="text-sm text-[rgb(var(--c-muted))]">Manage all platform users across 4 roles</p></div>
        <Button onClick={()=>toast({type:'info',title:'Create user form opening'})}>+ Create User</Button>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <KPICard title="Total Users" value={USERS.length} icon="👥" color="purple"/>
        <KPICard title="Farmers" value={USERS.filter(u=>u.role==='farmer').length} icon="👨‍🌾" color="green"/>
        <KPICard title="Buyers" value={USERS.filter(u=>u.role==='buyer').length} icon="🛍️" color="blue"/>
        <KPICard title="Transporters" value={USERS.filter(u=>u.role==='transporter').length} icon="🚛" color="amber"/>
        <KPICard title="Pending Verify" value={USERS.filter(u=>u.status==='pending_verification').length} icon="⏳" color="red"/>
      </div>
      <div className="flex items-center gap-3">
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by name or email…" className="flex-1 max-w-xs px-3 py-2 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-purple-500/30"/>
        <Tabs tabs={[{value:'all',label:'All'},{value:'farmer',label:'Farmers'},{value:'buyer',label:'Buyers'},{value:'transporter',label:'Transporters'},{value:'pending',label:'Pending'}]} active={tab} onChange={setTab}/>
      </div>
      <DataCard>
        <DataTable columns={[
          {key:'name',label:'User',render:(v,r)=>(
            <div><p className="font-bold text-xs">{v}</p><p className="text-[8px] text-[rgb(var(--c-muted))]">{r.email}</p></div>
          )},
          {key:'role',label:'Role',render:v=><Badge color={RC[v]||'gray'} size="xs" className="capitalize">{v}</Badge>},
          {key:'status',label:'Status',render:v=><Badge color={SC[v]||'gray'} dot size="xs">{v.replace(/_/g,' ')}</Badge>},
          {key:'profile',label:'Profile'},
          {key:'location',label:'Location'},
          {key:'joined',label:'Joined'},
          {key:'phone',label:'Phone'},
          {key:'id',label:'Actions',sortable:false,render:(_,r)=>(
            <div className="flex gap-1.5 flex-wrap">
              {r.status==='pending_verification' && <button onClick={()=>verify(r)} className="text-[9px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold hover:bg-green-200">✅ Verify</button>}
              {r.status==='active' && <button onClick={()=>suspend(r)} className="text-[9px] bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-bold hover:bg-amber-200">Suspend</button>}
              {r.status==='suspended' && <button onClick={()=>verify(r)} className="text-[9px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold">Reactivate</button>}
              <button onClick={()=>toast({type:'info',title:`Viewing ${r.name}`})} className="text-[9px] text-blue-600 font-bold hover:underline">View</button>
              <button onClick={()=>del(r)} className="text-[9px] text-red-500 font-bold hover:underline">Delete</button>
            </div>
          )},
        ]} rows={filtered}/>
      </DataCard>
    </div>
  );
}