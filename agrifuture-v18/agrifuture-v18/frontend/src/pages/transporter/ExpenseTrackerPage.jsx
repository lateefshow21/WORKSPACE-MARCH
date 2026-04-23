import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, DataCard, KPICard, Modal } from '../../components/ui/index.jsx';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';

const api = (url,m='GET',b) => { const t=localStorage.getItem('agri_token'); return fetch(url,{method:m,headers:{'Content-Type':'application/json',Authorization:`Bearer ${t}`},body:b?JSON.stringify(b):undefined}).then(r=>r.json()).catch(()=>({})); };

const TYPE_COLORS = { fuel:'#f59e0b', toll:'#6b7280', loading:'#3b82f6', maintenance:'#ef4444', agent:'#8b5cf6', other:'#10b981' };
const TYPE_ICONS = { fuel:'⛽', toll:'🛣️', loading:'📦', maintenance:'🔧', agent:'🤝', other:'💸' };
const DEMO_EXPENSES = [
  {_id:'e1',type:'fuel',vehicle:'ABJ-384-HG',amount:48000,litres:60,pricePerLitre:800,date:'2024-10-15',route:'Lafia→Garki FCT',shipment:'SHIP-002411',notes:'Shell, Keffi'},
  {_id:'e2',type:'toll',vehicle:'ABJ-384-HG',amount:1800,date:'2024-10-15',route:'Lafia→Garki FCT',shipment:'SHIP-002411',notes:'Nyanya toll'},
  {_id:'e3',type:'loading',vehicle:'FCT-123-KL',amount:5000,date:'2024-10-11',route:'Jos→Wuse II',shipment:'SHIP-002408',notes:'Farm gate loading'},
  {_id:'e4',type:'maintenance',vehicle:'ABJ-512-YZ',amount:45000,date:'2024-10-10',notes:'Brake pad + oil change, Karu'},
  {_id:'e5',type:'fuel',vehicle:'FCT-123-KL',amount:22400,litres:28,pricePerLitre:800,date:'2024-10-11',route:'Jos→Wuse II',shipment:'SHIP-002408'},
  {_id:'e6',type:'agent',vehicle:'ABJ-384-HG',amount:12000,date:'2024-10-13',route:'Karu→Kano',notes:'Kaduna checkpoint agent'},
];
const MONTHLY_DATA = [
  {m:'May',expenses:98000,revenue:240000,profit:142000},{m:'Jun',expenses:112000,revenue:310000,profit:198000},
  {m:'Jul',expenses:95000,revenue:280000,profit:185000},{m:'Aug',expenses:145000,revenue:420000,profit:275000},
  {m:'Sep',expenses:128000,revenue:385000,profit:257000},{m:'Oct',expenses:134200,revenue:495000,profit:360800},
];

export default function ExpenseTrackerPage() {
  const { toast } = useToast();
  const [expenses, setExpenses] = useState(DEMO_EXPENSES);
  const [tab, setTab] = useState('expenses');
  const [addModal, setAddModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [filterType, setFilterType] = useState('all');
  const [form, setForm] = useState({ type:'fuel', vehicle:'', amount:'', date:new Date().toISOString().split('T')[0], route:'', shipment:'', notes:'', litres:'', pricePerLitre:'' });

  useEffect(() => { api('/api/expenses').then(r=>{ if(r.data?.expenses?.length) setExpenses(r.data.expenses); }); }, []);

  const addExpense = async () => {
    if (!form.type||!form.amount||!form.date||!form.vehicle) return toast.error('Fill required fields');
    setSaving(true);
    const r = await api('/api/expenses','POST',form);
    setSaving(false);
    const exp = r.data?.expense||{ _id:`e${Date.now()}`, ...form, amount:Number(form.amount), loggedAt:new Date() };
    setExpenses(p=>[exp,...p]);
    toast.success('✅ Expense logged!');
    setAddModal(false);
    setForm({ type:'fuel', vehicle:'', amount:'', date:new Date().toISOString().split('T')[0], route:'', shipment:'', notes:'', litres:'', pricePerLitre:'' });
  };

  const filtered = filterType==='all' ? expenses : expenses.filter(e=>e.type===filterType);
  const totalFiltered = filtered.reduce((s,e)=>s+Number(e.amount),0);
  const byType = Object.entries(expenses.reduce((acc,e)=>{ acc[e.type]=(acc[e.type]||0)+Number(e.amount); return acc; },{})).map(([type,value])=>({type,value,color:TYPE_COLORS[type]||'#6b7280'}));
  const totalExpenses = expenses.reduce((s,e)=>s+Number(e.amount),0);
  const netRevenue = MONTHLY_DATA[MONTHLY_DATA.length-1].revenue;
  const netProfit = MONTHLY_DATA[MONTHLY_DATA.length-1].profit;
  const marginPct = ((netProfit/netRevenue)*100).toFixed(1);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-black">⛽ Fuel & Expense Tracker</h1><p className="text-sm text-[rgb(var(--c-muted))]">Log expenses · Track profitability · Monitor fuel efficiency</p></div>
        <Button onClick={()=>setAddModal(true)}>+ Log Expense</Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="This Month Expenses" value={`₦${(totalExpenses/1000).toFixed(0)}K`} icon="💸" color="red"/>
        <KPICard title="Gross Revenue" value={`₦${(netRevenue/1000).toFixed(0)}K`} icon="💰" color="green"/>
        <KPICard title="Net Profit" value={`₦${(netProfit/1000).toFixed(0)}K`} icon="📈" color="teal"/>
        <KPICard title="Net Margin" value={`${marginPct}%`} icon="📊" color="blue" trendValue="+2.1pp" trend="up"/>
      </div>

      <div className="flex gap-1.5">
        {[['expenses','🧾 Expenses'],['analytics','📊 Analytics'],['profit','💰 P&L']].map(([v,l])=>(
          <button key={v} onClick={()=>setTab(v)} className={`px-3 py-1.5 text-xs font-bold rounded-xl transition ${tab===v?'bg-amber-600 text-white':'border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>{l}</button>
        ))}
      </div>

      {tab==='expenses' && (
        <>
          <div className="flex gap-2 flex-wrap">
            {['all','fuel','toll','loading','maintenance','agent'].map(t=>(
              <button key={t} onClick={()=>setFilterType(t)} className={`px-3 py-1.5 text-xs font-bold rounded-xl transition ${filterType===t?'bg-amber-600 text-white':'border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>{TYPE_ICONS[t]||'💸'} {t}</button>
            ))}
          </div>
          <div className="space-y-3">
            {filtered.map(e=>(
              <div key={e._id} className="bg-[rgb(var(--c-surface))] rounded-2xl border-2 border-[rgb(var(--c-border))] p-3 flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0" style={{backgroundColor:`${TYPE_COLORS[e.type]}20`}}>{TYPE_ICONS[e.type]||'💸'}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2"><p className="font-extrabold capitalize">{e.type}</p><Badge color="gray" size="xs">{e.vehicle}</Badge>{e.shipment&&<Badge color="blue" size="xs">{e.shipment}</Badge>}</div>
                  <p className="text-xs text-[rgb(var(--c-muted))] truncate">{e.notes||e.route||'—'} · {e.date}</p>
                  {e.litres&&<p className="text-[10px] text-amber-600 font-medium">{e.litres}L @ ₦{e.pricePerLitre}/L</p>}
                </div>
                <p className="font-extrabold text-red-600 shrink-0">-₦{Number(e.amount).toLocaleString()}</p>
              </div>
            ))}
            <div className="bg-[rgb(var(--c-bg))] rounded-xl p-3 flex justify-between font-extrabold border border-[rgb(var(--c-border))]">
              <span>Total {filterType==='all'?'':'('+filterType+')'}</span>
              <span className="text-red-600">-₦{totalFiltered.toLocaleString()}</span>
            </div>
          </div>
        </>
      )}

      {tab==='analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="📊 Expenses by Type">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart><Pie data={byType} cx="50%" cy="50%" outerRadius={85} dataKey="value" nameKey="type" label={({type,percent})=>`${type} ${(percent*100).toFixed(0)}%`} labelLine={false}>{byType.map((b,i)=><Cell key={i} fill={b.color}/>)}</Pie><Tooltip formatter={v=>[`₦${Number(v).toLocaleString()}`,'Amount']}/></PieChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="💸 Expense Breakdown">
            {byType.sort((a,b)=>b.value-a.value).map(b=>(
              <div key={b.type} className="mb-3">
                <div className="flex justify-between text-xs mb-1">
                  <div className="flex items-center gap-1.5"><span className="text-base">{TYPE_ICONS[b.type]||'💸'}</span><span className="font-semibold capitalize">{b.type}</span></div>
                  <span className="font-extrabold" style={{color:b.color}}>₦{Number(b.value).toLocaleString()}</span>
                </div>
                <div className="w-full bg-[rgb(var(--c-bg))] rounded-full h-2"><div className="h-2 rounded-full" style={{width:`${(b.value/totalExpenses)*100}%`,backgroundColor:b.color}}/></div>
              </div>
            ))}
          </DataCard>
        </div>
      )}

      {tab==='profit' && (
        <DataCard title="💰 Monthly P&L — Revenue vs Expenses vs Profit">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={MONTHLY_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)"/>
              <XAxis dataKey="m" tick={{fontSize:10}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fontSize:10}} axisLine={false} tickLine={false} tickFormatter={v=>`₦${(v/1000).toFixed(0)}K`}/>
              <Tooltip formatter={v=>[`₦${Number(v).toLocaleString()}`]} contentStyle={{borderRadius:'12px',fontSize:'11px'}}/>
              <Bar dataKey="revenue" fill="#10b981" radius={[4,4,0,0]} name="Revenue"/>
              <Bar dataKey="expenses" fill="#ef4444" radius={[4,4,0,0]} name="Expenses"/>
              <Bar dataKey="profit" fill="#3b82f6" radius={[4,4,0,0]} name="Net Profit"/>
            </BarChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-3 gap-3 mt-4">
            {[['Total Revenue (6mo)',`₦${(MONTHLY_DATA.reduce((s,m)=>s+m.revenue,0)/1000000).toFixed(2)}M`,'green'],['Total Expenses',`₦${(MONTHLY_DATA.reduce((s,m)=>s+m.expenses,0)/1000000).toFixed(2)}M`,'red'],['Net Profit',`₦${(MONTHLY_DATA.reduce((s,m)=>s+m.profit,0)/1000000).toFixed(2)}M`,'blue']].map(([k,v,c])=>(
              <div key={k} className="bg-[rgb(var(--c-bg))] rounded-xl p-3 text-center"><p className="text-[9px] text-[rgb(var(--c-muted))] uppercase mb-0.5">{k}</p><p className={`font-extrabold text-${c}-600`}>{v}</p></div>
            ))}
          </div>
        </DataCard>
      )}

      {/* Add Expense Modal */}
      <Modal isOpen={addModal} onClose={()=>setAddModal(false)} title="⛽ Log Expense" size="md"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setAddModal(false)}>Cancel</Button><Button onClick={addExpense} loading={saving}>Log Expense</Button></div>}>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Type *</label><select value={form.type} onChange={e=>setForm(f=>({...f,type:e.target.value}))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none">{['fuel','toll','loading','maintenance','agent','other'].map(t=><option key={t}>{t}</option>)}</select></div>
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Amount (₦) *</label><input type="number" value={form.amount} onChange={e=>setForm(f=>({...f,amount:e.target.value}))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none"/></div>
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Vehicle *</label><input value={form.vehicle} onChange={e=>setForm(f=>({...f,vehicle:e.target.value}))} placeholder="e.g. ABJ-384-HG" className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none"/></div>
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Date *</label><input type="date" value={form.date} onChange={e=>setForm(f=>({...f,date:e.target.value}))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none"/></div>
          {form.type==='fuel'&&<><div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Litres</label><input type="number" value={form.litres} onChange={e=>setForm(f=>({...f,litres:e.target.value}))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none"/></div><div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Price/Litre (₦)</label><input type="number" value={form.pricePerLitre} onChange={e=>setForm(f=>({...f,pricePerLitre:e.target.value}))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none"/></div></>}
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Route</label><input value={form.route} onChange={e=>setForm(f=>({...f,route:e.target.value}))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none"/></div>
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Shipment</label><input value={form.shipment} onChange={e=>setForm(f=>({...f,shipment:e.target.value}))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none"/></div>
          <div className="col-span-2"><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Notes</label><textarea value={form.notes} onChange={e=>setForm(f=>({...f,notes:e.target.value}))} rows={2} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none resize-none"/></div>
        </div>
      </Modal>
    </div>
  );
}
