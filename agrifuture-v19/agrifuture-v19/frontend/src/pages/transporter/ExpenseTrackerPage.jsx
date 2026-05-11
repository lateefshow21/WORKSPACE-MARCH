import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, DataCard, KPICard, Modal, Tabs } from '../../components/ui/index.jsx';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell } from 'recharts';
import { v19Api } from '../../lib/roleApi.js';

const CATS={fuel:{icon:'⛽',color:'#f59e0b'},maintenance:{icon:'🔧',color:'#6366f1'},tolls:{icon:'🛣️',color:'#10b981'},driver_wages:{icon:'👤',color:'#3b82f6'},insurance:{icon:'🛡️',color:'#8b5cf6'},loading:{icon:'📦',color:'#f87171'},other:{icon:'📝',color:'#9ca3af'}};
const DEMO=[
  {_id:'ex1',type:'fuel',amount:42000,date:'2024-10-15',vehicle:'ABJ-512-YZ',description:'Diesel — Nasarawa to Lagos route',litres:120,pricePerLitre:350,receipt:true},
  {_id:'ex2',type:'tolls',amount:8400,date:'2024-10-15',vehicle:'ABJ-512-YZ',description:'Lagos express tolls — both ways',receipt:true},
  {_id:'ex3',type:'maintenance',amount:35000,date:'2024-10-10',vehicle:'KD-881-LGA',description:'Brake pad replacement + oil change',receipt:true},
  {_id:'ex4',type:'driver_wages',amount:65000,date:'2024-10-01',vehicle:'All',description:'Driver wages — October 2024',receipt:false},
  {_id:'ex5',type:'fuel',amount:28000,date:'2024-10-12',vehicle:'KD-881-LGA',description:'Diesel — Kano to Abuja',litres:80,pricePerLitre:350,receipt:true},
  {_id:'ex6',type:'loading',amount:12000,date:'2024-10-16',vehicle:'ABJ-512-YZ',description:'Loading/offloading labour Kano',receipt:false},
];
const BY_MONTH=[{m:'Jul',total:286000},{m:'Aug',total:312000},{m:'Sep',total:298000},{m:'Oct',total:190400}];

export default function ExpenseTrackerPage() {
  const {toast}=useToast();
  const [expenses,setExpenses]=useState(DEMO);
  const [tab,setTab]=useState('list');
  const [addModal,setAddModal]=useState(false);
  const [filterCat,setFilterCat]=useState('');
  const [filterMonth,setFilterMonth]=useState('');
  const [form,setForm]=useState({type:'fuel',amount:'',date:new Date().toISOString().split('T')[0],vehicle:'',description:'',litres:'',pricePerLitre:'',receipt:false});
  const [saving,setSaving]=useState(false);

  useEffect(()=>{
    v19Api.expenseList().then(r=>{if(r.data?.data?.expenses?.length)setExpenses(r.data.data.expenses);});
  },[]);

  const filtered=expenses.filter(e=>(!filterCat||e.type===filterCat)&&(!filterMonth||e.date.startsWith(filterMonth)));
  const total=filtered.reduce((s,e)=>s+e.amount,0);
  const byType=Object.entries(expenses.reduce((acc,e)=>{acc[e.type]=(acc[e.type]||0)+e.amount;return acc;},{})).map(([name,value])=>({name,value,color:(CATS[name]||{color:'#9ca3af'}).color})).sort((a,b)=>b.value-a.value);

  const add=async()=>{
    if(!form.type||!form.amount||!form.date) return toast.error('Type, amount and date required.');
    setSaving(true);
    const r=await v19Api.expenseAdd({...form,amount:Number(form.amount),litres:form.litres?Number(form.litres):undefined,pricePerLitre:form.pricePerLitre?Number(form.pricePerLitre):undefined});
    const item=r.data?.data?.expense||{_id:`ex${Date.now()}`,...form,amount:Number(form.amount)};
    setExpenses(p=>[item,...p]);
    toast.success('Expense logged!');setAddModal(false);setForm({type:'fuel',amount:'',date:new Date().toISOString().split('T')[0],vehicle:'',description:'',litres:'',pricePerLitre:'',receipt:false});
    setSaving(false);
  };

  const inp="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-amber-500/30 transition";
  const F=({label,children})=>(<div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">{label}</label>{children}</div>);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-black">💸 Expense Tracker</h1><p className="text-sm text-[rgb(var(--c-muted))]">Fuel · Maintenance · Tolls · Wages — v19 Platinum</p></div>
        <Button size="sm" onClick={()=>setAddModal(true)}>➕ Log Expense</Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-gradient-to-br from-red-500 to-rose-600 rounded-2xl p-4 text-white"><p className="text-xs font-semibold opacity-80 mb-1">Total Expenses (Oct)</p><p className="text-2xl font-extrabold">₦{(expenses.filter(e=>e.date.startsWith('2024-10')).reduce((s,e)=>s+e.amount,0)/1000).toFixed(0)}K</p><p className="text-xs mt-1 text-red-200">YTD: ₦{(expenses.reduce((s,e)=>s+e.amount,0)/1000).toFixed(0)}K</p></div>
        <KPICard title="Fuel Costs"   value={`₦${(expenses.filter(e=>e.type==='fuel').reduce((s,e)=>s+e.amount,0)/1000).toFixed(0)}K`} icon="⛽" color="amber" subtitle="All time"/>
        <KPICard title="Maintenance"  value={`₦${(expenses.filter(e=>e.type==='maintenance').reduce((s,e)=>s+e.amount,0)/1000).toFixed(0)}K`} icon="🔧" color="purple"/>
        <KPICard title="No Receipt"   value={expenses.filter(e=>!e.receipt).length} icon="⚠️" color="red" subtitle="Missing receipts"/>
      </div>

      <Tabs tabs={[{value:'list',label:'📋 Expenses'},{value:'analytics',label:'📊 Analytics'}]} active={tab} onChange={setTab}/>

      {tab==='list'&&(
        <>
          <div className="flex gap-2 flex-wrap">
            <select className="px-3 py-2 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))]" value={filterCat} onChange={e=>setFilterCat(e.target.value)}>
              <option value="">All Categories</option>
              {Object.keys(CATS).map(k=><option key={k} value={k}>{CATS[k].icon} {k.replace('_',' ')}</option>)}
            </select>
            <select className="px-3 py-2 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))]" value={filterMonth} onChange={e=>setFilterMonth(e.target.value)}>
              <option value="">All Months</option>
              <option value="2024-10">October 2024</option>
              <option value="2024-09">September 2024</option>
              <option value="2024-08">August 2024</option>
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-left text-[10px] uppercase text-[rgb(var(--c-muted))] border-b border-[rgb(var(--c-border))]">
                {['Date','Category','Description','Vehicle','Amount','Receipt'].map(h=><th key={h} className="pb-2 pr-4 font-bold">{h}</th>)}
              </tr></thead>
              <tbody>
                {filtered.map(e=>{
                  const meta=CATS[e.type]||{icon:'📝',color:'#9ca3af'};
                  return (
                    <tr key={e._id} className="border-b border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]">
                      <td className="py-2.5 pr-4 text-[rgb(var(--c-muted))]">{e.date}</td>
                      <td className="py-2.5 pr-4"><span className="px-2 py-0.5 rounded-full text-xs font-semibold" style={{background:meta.color+'22',color:meta.color}}>{meta.icon} {e.type.replace('_',' ')}</span></td>
                      <td className="py-2.5 pr-4 max-w-[180px] truncate">{e.description}{e.litres&&<span className="text-[rgb(var(--c-muted))] ml-1">· {e.litres}L @ ₦{e.pricePerLitre}/L</span>}</td>
                      <td className="py-2.5 pr-4 text-[rgb(var(--c-muted))]">{e.vehicle||'—'}</td>
                      <td className="py-2.5 pr-4 font-bold">₦{e.amount.toLocaleString()}</td>
                      <td className="py-2.5">{e.receipt?<span className="text-green-600">✅</span>:<span className="text-red-500">⚠️ Missing</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot><tr className="border-t-2 border-[rgb(var(--c-border))]"><td colSpan={4} className="py-2 font-bold text-sm">Total</td><td className="py-2 font-black text-red-600">₦{total.toLocaleString()}</td><td/></tr></tfoot>
            </table>
          </div>
        </>
      )}

      {tab==='analytics'&&(
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="📅 Monthly Expenses">
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={BY_MONTH}><CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.5}/><XAxis dataKey="m" tick={{fontSize:10}}/><YAxis tickFormatter={v=>`₦${(v/1000).toFixed(0)}K`} tick={{fontSize:9}} width={50}/><Tooltip formatter={v=>`₦${v.toLocaleString()}`}/><Bar dataKey="total" fill="#f87171" radius={[4,4,0,0]} name="Expenses"/></BarChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="🥧 By Category">
            <ResponsiveContainer width="100%" height={200}>
              <PieChart><Pie data={byType} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={70} label={({name,percent})=>`${name.replace('_',' ')} ${(percent*100).toFixed(0)}%`} labelLine={false} fontSize={9}>
                {byType.map((e,i)=><Cell key={i} fill={e.color}/>)}
              </Pie><Tooltip formatter={v=>`₦${v.toLocaleString()}`}/></PieChart>
            </ResponsiveContainer>
          </DataCard>
        </div>
      )}

      <Modal isOpen={addModal} onClose={()=>setAddModal(false)} title="➕ Log Expense" size="md">
        <div className="grid grid-cols-2 gap-3">
          <F label="Category *"><select className={inp} value={form.type} onChange={e=>setForm(f=>({...f,type:e.target.value}))}>
            {Object.entries(CATS).map(([k,v])=><option key={k} value={k}>{v.icon} {k.replace('_',' ')}</option>)}
          </select></F>
          <F label="Amount (₦) *"><input className={inp} type="number" value={form.amount} onChange={e=>setForm(f=>({...f,amount:e.target.value}))} placeholder="42000"/></F>
          <F label="Date *"><input className={inp} type="date" value={form.date} onChange={e=>setForm(f=>({...f,date:e.target.value}))}/></F>
          <F label="Vehicle"><input className={inp} value={form.vehicle} onChange={e=>setForm(f=>({...f,vehicle:e.target.value}))} placeholder="ABJ-512-YZ"/></F>
          {form.type==='fuel'&&<><F label="Litres"><input className={inp} type="number" value={form.litres} onChange={e=>setForm(f=>({...f,litres:e.target.value}))} placeholder="120"/></F><F label="₦/Litre"><input className={inp} type="number" value={form.pricePerLitre} onChange={e=>setForm(f=>({...f,pricePerLitre:e.target.value}))} placeholder="350"/></F></>}
        </div>
        <div className="mt-3"><F label="Description"><input className={inp} value={form.description} onChange={e=>setForm(f=>({...f,description:e.target.value}))} placeholder="Brief description…"/></F></div>
        <label className="flex items-center gap-2 mt-3 text-sm cursor-pointer"><input type="checkbox" checked={form.receipt} onChange={e=>setForm(f=>({...f,receipt:e.target.checked}))} className="accent-amber-500"/> I have a receipt for this expense</label>
        <div className="flex gap-2 justify-end mt-4"><Button variant="secondary" size="sm" onClick={()=>setAddModal(false)}>Cancel</Button><Button size="sm" loading={saving} onClick={add}>Log Expense</Button></div>
      </Modal>
    </div>
  );
}
