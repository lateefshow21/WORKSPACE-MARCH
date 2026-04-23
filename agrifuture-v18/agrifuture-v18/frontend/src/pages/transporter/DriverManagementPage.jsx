import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, DataCard, KPICard, Modal } from '../../components/ui/index.jsx';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const api = (url,m='GET',b) => { const t=localStorage.getItem('agri_token'); return fetch(url,{method:m,headers:{'Content-Type':'application/json',Authorization:`Bearer ${t}`},body:b?JSON.stringify(b):undefined}).then(r=>r.json()).catch(()=>({})); };

const DEMO_DRIVERS = [
  { _id:'d1', name:'Musa Ibrahim', phone:'0804411000', email:'musa@fleet.ng', licenseNo:'FCT-DL-2019-004411', licenseClass:'C', licenseExpiry:'2026-06-15', status:'active', assignedVehicle:'ABJ-384-HG', totalDeliveries:42, rating:4.8, onTimeRate:91, incidents:0, joinedAt:'2021-03-15', earnings:{thisMonth:180000,total:1840000} },
  { _id:'d2', name:'Kola Adebisi', phone:'0805678000', email:'kola@fleet.ng', licenseNo:'FCT-DL-2021-005678', licenseClass:'B', licenseExpiry:'2027-08-20', status:'active', assignedVehicle:'FCT-123-KL', totalDeliveries:18, rating:4.5, onTimeRate:83, incidents:1, joinedAt:'2022-01-10', earnings:{thisMonth:95000,total:620000} },
  { _id:'d3', name:'Haruna Sule', phone:'0806789000', email:'haruna@fleet.ng', licenseNo:'FCT-DL-2018-006789', licenseClass:'C', licenseExpiry:'2025-09-30', status:'off_duty', assignedVehicle:'ABJ-512-YZ', totalDeliveries:67, rating:4.7, onTimeRate:88, incidents:2, joinedAt:'2020-06-01', earnings:{thisMonth:210000,total:2890000} },
];
const PERF_DATA = [
  {m:'May',deliveries:6,onTime:5,earnings:180000},{m:'Jun',deliveries:8,onTime:7,earnings:240000},
  {m:'Jul',deliveries:7,onTime:6,earnings:210000},{m:'Aug',deliveries:10,onTime:9,earnings:300000},
  {m:'Sep',deliveries:9,onTime:8,earnings:270000},{m:'Oct',deliveries:12,onTime:11,earnings:360000},
];

export default function DriverManagementPage() {
  const { toast } = useToast();
  const [drivers, setDrivers] = useState(DEMO_DRIVERS);
  const [perfDriver, setPerfDriver] = useState(null);
  const [addModal, setAddModal] = useState(false);
  const [detailModal, setDetailModal] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name:'', phone:'', email:'', licenseNo:'', licenseClass:'C', licenseExpiry:'', assignedVehicle:'' });

  useEffect(() => { api('/api/fleet/drivers').then(r=>{ if(r.data?.drivers?.length) setDrivers(r.data.drivers); }); }, []);

  const addDriver = async () => {
    if (!form.name||!form.phone||!form.licenseNo) return toast.error('Fill required fields');
    setSaving(true);
    const r = await api('/api/fleet/drivers','POST',form);
    setSaving(false);
    const d = r.data?.driver||{ _id:`d${Date.now()}`, ...form, status:'active', totalDeliveries:0, rating:0, onTimeRate:0, incidents:0, joinedAt:new Date().toISOString(), earnings:{thisMonth:0,total:0} };
    setDrivers(p=>[...p,d]);
    toast.success('✅ Driver added!');
    setAddModal(false);
  };

  const STATUS_COLOR = { active:'green', off_duty:'amber', suspended:'red' };
  const avgRating = drivers.length ? (drivers.reduce((s,d)=>s+d.rating,0)/drivers.length).toFixed(1) : 0;

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-black">👤 Driver Management</h1><p className="text-sm text-[rgb(var(--c-muted))]">Manage drivers · Track performance · License compliance</p></div>
        <Button onClick={()=>setAddModal(true)}>+ Add Driver</Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Total Drivers" value={drivers.length} icon="👤" color="amber"/>
        <KPICard title="Active" value={drivers.filter(d=>d.status==='active').length} icon="✅" color="green"/>
        <KPICard title="Avg Rating" value={`⭐ ${avgRating}`} icon="⭐" color="blue"/>
        <KPICard title="Total Deliveries" value={drivers.reduce((s,d)=>s+d.totalDeliveries,0)} icon="📦" color="teal"/>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {drivers.map(d=>(
          <div key={d._id} className="bg-[rgb(var(--c-surface))] rounded-2xl border-2 border-[rgb(var(--c-border))] hover:border-amber-300 p-4 hover:shadow-md transition cursor-pointer" onClick={()=>setDetailModal(d)}>
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center text-xl font-extrabold text-amber-700 shrink-0">{d.name.split(' ').map(n=>n[0]).join('').slice(0,2)}</div>
                <div>
                  <div className="flex items-center gap-2 mb-0.5"><p className="font-extrabold">{d.name}</p><Badge color={STATUS_COLOR[d.status]||'gray'} dot size="xs">{d.status.replace('_',' ')}</Badge></div>
                  <p className="text-xs text-[rgb(var(--c-muted))]">📋 {d.licenseNo} (Class {d.licenseClass})</p>
                  <p className="text-xs text-[rgb(var(--c-muted))]">🚛 {d.assignedVehicle}</p>
                </div>
              </div>
              <div className="text-right shrink-0"><p className="font-extrabold text-green-600">₦{(d.earnings.total/1000000).toFixed(2)}M</p><p className="text-[10px] text-[rgb(var(--c-muted))]">{d.totalDeliveries} deliveries</p></div>
            </div>
            <div className="grid grid-cols-3 gap-2 text-[10px] mb-3">
              {[['Rating',`⭐ ${d.rating}`],['On-Time',`${d.onTimeRate}%`],['This Month',`₦${(d.earnings.thisMonth/1000).toFixed(0)}K`]].map(([k,v])=>(
                <div key={k} className="bg-[rgb(var(--c-bg))] rounded-lg p-1.5"><p className="text-[rgb(var(--c-muted))] text-[8px] uppercase mb-0.5">{k}</p><p className="font-extrabold">{v}</p></div>
              ))}
            </div>
            <div className="flex items-center justify-between text-[10px]">
              <span className={`font-bold ${new Date(d.licenseExpiry)>new Date()?'text-green-600':'text-red-500'}`}>📄 License expires: {d.licenseExpiry}</span>
              {d.incidents>0&&<span className="text-red-500 font-bold">⚠️ {d.incidents} incident(s)</span>}
            </div>
            <div className="mt-3 flex gap-2" onClick={e=>e.stopPropagation()}>
              <button onClick={()=>{setPerfDriver(d);}} className="flex-1 py-1.5 text-[10px] font-bold border border-[rgb(var(--c-border))] rounded-xl hover:bg-[rgb(var(--c-bg))] transition">📊 Performance</button>
            </div>
          </div>
        ))}
      </div>

      {/* Performance Modal */}
      <Modal isOpen={!!perfDriver} onClose={()=>setPerfDriver(null)} title={`📊 ${perfDriver?.name} — Performance`} size="lg"
        footer={<div className="flex justify-end"><Button variant="secondary" onClick={()=>setPerfDriver(null)}>Close</Button></div>}>
        {perfDriver&&(
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3 text-xs">
              {[['Total Deliveries',perfDriver.totalDeliveries],['Avg Rating',`⭐ ${perfDriver.rating}`],['On-Time Rate',`${perfDriver.onTimeRate}%`],['Incidents',perfDriver.incidents],['This Month',`₦${(perfDriver.earnings.thisMonth/1000).toFixed(0)}K`],['Total Earned',`₦${(perfDriver.earnings.total/1000000).toFixed(2)}M`]].map(([k,v])=>(
                <div key={k} className="bg-[rgb(var(--c-bg))] rounded-xl p-2.5"><p className="text-[9px] text-[rgb(var(--c-muted))] uppercase mb-0.5">{k}</p><p className="font-extrabold">{v}</p></div>
              ))}
            </div>
            <DataCard title="Monthly Deliveries & Earnings">
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={PERF_DATA}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)"/>
                  <XAxis dataKey="m" tick={{fontSize:9}} axisLine={false} tickLine={false}/>
                  <YAxis tick={{fontSize:9}} axisLine={false} tickLine={false} tickFormatter={v=>`₦${(v/1000).toFixed(0)}K`}/>
                  <Tooltip formatter={v=>[`₦${Number(v).toLocaleString()}`,'Earnings']} contentStyle={{borderRadius:'12px',fontSize:'11px'}}/>
                  <Bar dataKey="earnings" fill="#f59e0b" radius={[6,6,0,0]}/>
                </BarChart>
              </ResponsiveContainer>
            </DataCard>
          </div>
        )}
      </Modal>

      {/* Add Driver Modal */}
      <Modal isOpen={addModal} onClose={()=>setAddModal(false)} title="👤 Add Driver" size="md"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setAddModal(false)}>Cancel</Button><Button onClick={addDriver} loading={saving}>Add Driver</Button></div>}>
        <div className="grid grid-cols-2 gap-4">
          {[['name','Full Name *'],['phone','Phone *'],['email','Email'],['licenseNo','License No. *'],['licenseExpiry','License Expiry'],['assignedVehicle','Assigned Vehicle (plate)']].map(([k,l])=>(
            <div key={k}><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">{l}</label><input type={k==='licenseExpiry'?'date':'text'} value={form[k]||''} onChange={e=>setForm(f=>({...f,[k]:e.target.value}))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none"/></div>
          ))}
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">License Class</label><select value={form.licenseClass} onChange={e=>setForm(f=>({...f,licenseClass:e.target.value}))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none">{['A','B','C','D','E'].map(c=><option key={c}>{c}</option>)}</select></div>
        </div>
      </Modal>
    </div>
  );
}
