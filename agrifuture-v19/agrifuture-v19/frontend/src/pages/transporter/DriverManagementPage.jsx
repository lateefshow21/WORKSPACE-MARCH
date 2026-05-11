import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, KPICard, Modal, Tabs } from '../../components/ui/index.jsx';
import { v19Api } from '../../lib/roleApi.js';

const DEMO=[
  {_id:'d1',name:'Aminu Bello',     phone:'0901001001',email:'aminu@driver.ng', licenseNo:'KDL-2019-4821',licenseExpiry:'2026-08-01',status:'on_duty',  assignedVehicle:'ABJ-512-YZ',tripsCompleted:248,rating:4.8,onTimeRate:92,totalEarned:2480000,joinedAt:'2022-01-15',emergencyContact:'08021001001',bloodGroup:'O+'},
  {_id:'d2',name:'Chukwuma Okafor', phone:'0902002002',email:'chuks@driver.ng', licenseNo:'LGL-2020-0921',licenseExpiry:'2025-12-15',status:'off_duty', assignedVehicle:null,       tripsCompleted:182,rating:4.6,onTimeRate:88,totalEarned:1820000,joinedAt:'2022-06-01',emergencyContact:'08022002002',bloodGroup:'A+'},
  {_id:'d3',name:'Garba Musa',      phone:'0903003003',email:'garba@driver.ng',  licenseNo:'KNL-2021-3344',licenseExpiry:'2026-03-20',status:'on_duty',  assignedVehicle:'KD-881-LGA',tripsCompleted:156,rating:4.7,onTimeRate:90,totalEarned:1560000,joinedAt:'2023-01-20',emergencyContact:'08023003003',bloodGroup:'B+'},
  {_id:'d4',name:'Precious Okeke',  phone:'0904004004',email:'precious@driver.ng',licenseNo:'ABL-2022-5511',licenseExpiry:'2025-10-01',status:'suspended',assignedVehicle:null,       tripsCompleted:94, rating:4.2,onTimeRate:80,totalEarned:940000, joinedAt:'2023-08-15',emergencyContact:'08024004004',bloodGroup:'AB+'},
];
const STATUS_META={on_duty:{color:'green',icon:'🟢'},off_duty:{color:'gray',icon:'⚫'},suspended:{color:'red',icon:'🔴'},on_leave:{color:'amber',icon:'🟡'}};

export default function DriverManagementPage() {
  const {toast}=useToast();
  const [drivers,setDrivers]=useState(DEMO);
  const [addModal,setAddModal]=useState(false);
  const [incidentModal,setIncidentModal]=useState(null);
  const [detailModal,setDetailModal]=useState(null);
  const [form,setForm]=useState({name:'',phone:'',email:'',licenseNo:'',licenseExpiry:'',emergencyContact:'',bloodGroup:'O+'});
  const [incForm,setIncForm]=useState({type:'minor',description:'',date:new Date().toISOString().split('T')[0],reportedBy:'Admin'});
  const [saving,setSaving]=useState(false);

  useEffect(()=>{ v19Api.driverList().then(r=>{if(r.data?.data?.drivers?.length)setDrivers(r.data.data.drivers);}); },[]);

  const add=async()=>{
    if(!form.name||!form.phone||!form.licenseNo) return toast.error('Name, phone and licence required.');
    setSaving(true);
    const r=await v19Api.driverAdd({...form,status:'off_duty',tripsCompleted:0,rating:0,onTimeRate:0});
    const item=r.data?.data?.driver||{_id:`d${Date.now()}`,...form,status:'off_duty',tripsCompleted:0,rating:0,onTimeRate:0};
    setDrivers(p=>[...p,item]);
    toast.success('Driver added!'); setAddModal(false); setForm({name:'',phone:'',email:'',licenseNo:'',licenseExpiry:'',emergencyContact:'',bloodGroup:'O+'}); setSaving(false);
  };
  const changeStatus=async(driver,status)=>{
    await v19Api.driverPatch(driver._id,{status});
    setDrivers(p=>p.map(d=>d._id===driver._id?{...d,status}:d));
    toast.success(`Status updated to ${status.replace('_',' ')}`);
  };
  const logIncident=async()=>{
    if(!incidentModal||!incForm.description) return toast.error('Description required.');
    setSaving(true);
    await v19Api.driverPatch(incidentModal._id,{incident:incForm});
    toast.success('Incident logged.'); setIncidentModal(null); setIncForm({type:'minor',description:'',date:new Date().toISOString().split('T')[0],reportedBy:'Admin'}); setSaving(false);
  };

  const onDuty=drivers.filter(d=>d.status==='on_duty').length;
  const expLicenses=drivers.filter(d=>d.licenseExpiry&&new Date(d.licenseExpiry)<new Date(Date.now()+7776000000)).length;

  const inp="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-amber-500/30 transition";
  const F=({label,children})=>(<div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">{label}</label>{children}</div>);

  return (
    <div className="space-y-5 p-4 max-w-6xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-black">👤 Driver Management</h1><p className="text-sm text-[rgb(var(--c-muted))]">Drivers · Performance · Incidents — v19 Platinum</p></div>
        <Button size="sm" onClick={()=>setAddModal(true)}>➕ Add Driver</Button>
      </div>

      {expLicenses>0&&<div className="flex items-center gap-2 px-4 py-2.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-sm dark:bg-amber-900/20 dark:border-amber-800 dark:text-amber-300"><span>⚠️</span><span>{expLicenses} driver licence{expLicenses>1?'s':''} expiring within 90 days</span></div>}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="On Duty"     value={onDuty}      icon="🟢" color="green" subtitle={`${drivers.filter(d=>d.status==='off_duty').length} off duty`}/>
        <KPICard title="Total Drivers"value={drivers.length}icon="👤" color="blue"/>
        <KPICard title="Avg Rating"  value={`${(drivers.reduce((s,d)=>s+(d.rating||0),0)/drivers.length).toFixed(1)}★`} icon="⭐" color="amber"/>
        <KPICard title="Avg On-Time" value={`${Math.round(drivers.reduce((s,d)=>s+(d.onTimeRate||0),0)/drivers.length)}%`} icon="⏱️" color="teal"/>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {drivers.map(d=>{
          const sm=STATUS_META[d.status]||{color:'gray',icon:'⚫'};
          const licExpiring=d.licenseExpiry&&new Date(d.licenseExpiry)<new Date(Date.now()+7776000000);
          return (
            <div key={d._id} className="p-4 rounded-2xl border border-[rgb(var(--c-border))] hover:shadow-sm transition">
              <div className="flex items-start gap-3 mb-3">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-xl text-white ${d.status==='on_duty'?'bg-green-500':d.status==='suspended'?'bg-red-500':'bg-gray-400'}`}>{d.name[0]}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-bold">{d.name}</span>
                    <Badge color={sm.color} dot size="xs">{d.status.replace(/_/g,' ')}</Badge>
                  </div>
                  <p className="text-xs text-[rgb(var(--c-muted))]">{d.phone} · {d.email||'—'}</p>
                  {d.assignedVehicle&&<p className="text-xs text-blue-600">🚛 {d.assignedVehicle}</p>}
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center mb-3">
                <div className="p-2 bg-[rgb(var(--c-bg))] rounded-xl"><p className="text-sm font-bold">{d.tripsCompleted}</p><p className="text-[9px] text-[rgb(var(--c-muted))]">Trips</p></div>
                <div className="p-2 bg-[rgb(var(--c-bg))] rounded-xl"><p className="text-sm font-bold">{d.rating||'—'}★</p><p className="text-[9px] text-[rgb(var(--c-muted))]">Rating</p></div>
                <div className="p-2 bg-[rgb(var(--c-bg))] rounded-xl"><p className="text-sm font-bold">{d.onTimeRate||0}%</p><p className="text-[9px] text-[rgb(var(--c-muted))]">On-Time</p></div>
              </div>
              <div className="flex gap-1 flex-wrap mb-3">
                <span className="text-[10px] px-2 py-0.5 bg-[rgb(var(--c-bg))] rounded-full">📋 Lic: {d.licenseNo||'—'}</span>
                {licExpiring&&<Badge color="amber" size="xs">⚠️ Lic exp: {d.licenseExpiry}</Badge>}
                {d.bloodGroup&&<span className="text-[10px] px-2 py-0.5 bg-[rgb(var(--c-bg))] rounded-full">🩸 {d.bloodGroup}</span>}
              </div>
              <div className="flex gap-2 flex-wrap">
                <Button variant="secondary" size="xs" onClick={()=>setDetailModal(d)}>👁 Profile</Button>
                <Button variant="secondary" size="xs" onClick={()=>setIncidentModal(d)}>⚠️ Incident</Button>
                {d.status==='on_duty'&&<Button variant="secondary" size="xs" onClick={()=>changeStatus(d,'off_duty')}>⏸️ Off Duty</Button>}
                {d.status==='off_duty'&&<Button variant="secondary" size="xs" onClick={()=>changeStatus(d,'on_duty')}>▶️ On Duty</Button>}
                {d.status!=='suspended'&&<Button variant="danger" size="xs" onClick={()=>changeStatus(d,'suspended')}>🚫 Suspend</Button>}
                {d.status==='suspended'&&<Button variant="secondary" size="xs" onClick={()=>changeStatus(d,'off_duty')}>♻️ Reinstate</Button>}
              </div>
            </div>
          );
        })}
      </div>

      {/* ADD DRIVER */}
      <Modal isOpen={addModal} onClose={()=>setAddModal(false)} title="➕ Add Driver" size="md">
        <div className="grid grid-cols-2 gap-3">
          <F label="Full Name *"><input className={inp} value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} placeholder="Aminu Bello"/></F>
          <F label="Phone *"><input className={inp} value={form.phone} onChange={e=>setForm(f=>({...f,phone:e.target.value}))} placeholder="09010XXXXX"/></F>
          <F label="Email"><input className={inp} type="email" value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))} placeholder="driver@email.ng"/></F>
          <F label="Blood Group"><select className={inp} value={form.bloodGroup} onChange={e=>setForm(f=>({...f,bloodGroup:e.target.value}))}>
            {['A+','A-','B+','B-','AB+','AB-','O+','O-'].map(b=><option key={b}>{b}</option>)}
          </select></F>
          <F label="Licence Number *"><input className={inp} value={form.licenseNo} onChange={e=>setForm(f=>({...f,licenseNo:e.target.value}))} placeholder="ABL-2024-XXXX"/></F>
          <F label="Licence Expiry"><input className={inp} type="date" value={form.licenseExpiry} onChange={e=>setForm(f=>({...f,licenseExpiry:e.target.value}))}/></F>
        </div>
        <div className="mt-3"><F label="Emergency Contact"><input className={inp} value={form.emergencyContact} onChange={e=>setForm(f=>({...f,emergencyContact:e.target.value}))} placeholder="Next of kin phone number"/></F></div>
        <div className="flex gap-2 justify-end mt-4"><Button variant="secondary" size="sm" onClick={()=>setAddModal(false)}>Cancel</Button><Button size="sm" loading={saving} onClick={add}>Add Driver</Button></div>
      </Modal>

      {/* INCIDENT */}
      <Modal isOpen={!!incidentModal} onClose={()=>setIncidentModal(null)} title={`⚠️ Log Incident — ${incidentModal?.name}`} size="sm">
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <F label="Incident Type"><select className={inp} value={incForm.type} onChange={e=>setIncForm(f=>({...f,type:e.target.value}))}><option value="minor">Minor</option><option value="accident">Accident</option><option value="traffic_violation">Traffic Violation</option><option value="cargo_damage">Cargo Damage</option><option value="policy_breach">Policy Breach</option></select></F>
            <F label="Date"><input className={inp} type="date" value={incForm.date} onChange={e=>setIncForm(f=>({...f,date:e.target.value}))}/></F>
          </div>
          <F label="Description *"><textarea className={inp} rows={3} value={incForm.description} onChange={e=>setIncForm(f=>({...f,description:e.target.value}))} placeholder="Describe what happened…"/></F>
          <div className="flex gap-2 justify-end"><Button variant="secondary" size="sm" onClick={()=>setIncidentModal(null)}>Cancel</Button><Button variant="warning" size="sm" loading={saving} onClick={logIncident}>Log Incident</Button></div>
        </div>
      </Modal>
    </div>
  );
}
