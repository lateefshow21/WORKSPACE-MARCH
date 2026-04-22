import { useState } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, DataCard, KPICard, Modal, Tabs } from '../../components/ui/index.jsx';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const DEMO = [
  { _id:'c1', contractNumber:'CTR-002411', title:'Q4 Rice Supply Agreement', buyer:{name:'FoodMart PLC',email:'contracts@foodmart.ng',phone:'014411000'}, type:'quarterly', status:'active', value:4800000, qtyPerDelivery:80, qtyUnit:'50kg bags', crop:'Rice FARO 44', grade:'A', pricePerUnit:5000, deliveryFrequency:'monthly', nextDelivery:'2023-11-15', contractEndDate:'2024-03-31', signedAt:'2023-10-01', deliveriesMade:1, totalDeliveries:6, conditions:'Grade A, moisture <13%, delivered Garki FCT. 7-day payment window.', penaltyPerDay:12000, escrowAmount:500000 },
  { _id:'c2', contractNumber:'CTR-002400', title:'Annual Chilli Export Supply', buyer:{name:'SpiceWorld Export Ltd',email:'buy@spiceworld.ng',phone:'018001234'}, type:'annual', status:'active', value:8640000, qtyPerDelivery:300, qtyUnit:'kg', crop:'Dried Red Chilli (Cayenne)', grade:'Premium', pricePerUnit:2400, deliveryFrequency:'bi-monthly', nextDelivery:'2023-12-01', contractEndDate:'2024-09-30', signedAt:'2023-09-15', deliveriesMade:2, totalDeliveries:12, conditions:'Cayenne Grade Premium, moisture <12%, export quality packaging. Lab certificate required.', penaltyPerDay:0, escrowAmount:960000 },
  { _id:'c3', contractNumber:'CTR-002415', title:'Moringa Powder — Trial Batch', buyer:{name:'HealthFirst NG',email:'buy@healthfirst.ng',phone:'017001234'}, type:'spot', status:'pending_signature', value:190000, qtyPerDelivery:50, qtyUnit:'kg', crop:'Moringa Powder', grade:'Organic', pricePerUnit:3800, deliveryFrequency:'one-time', nextDelivery:'2023-11-05', contractEndDate:'2023-11-05', signedAt:null, deliveriesMade:0, totalDeliveries:1, conditions:'Organic certified, lab tested for heavy metals. Humidity-controlled packaging.', penaltyPerDay:0, escrowAmount:0 },
  { _id:'c4', contractNumber:'CTR-002390', title:'Q3 Soybean — COMPLETED', buyer:{name:'NairaProtein Foods',email:'buy@nairaprotein.ng',phone:'018002345'}, type:'quarterly', status:'completed', value:3600000, qtyPerDelivery:600, qtyUnit:'kg', crop:'Soybean', grade:'Export', pricePerUnit:1500, deliveryFrequency:'monthly', nextDelivery:null, contractEndDate:'2023-09-30', signedAt:'2023-07-01', deliveriesMade:3, totalDeliveries:3, conditions:'Export Grade, sorted and cleaned.', penaltyPerDay:0, escrowAmount:0 },
];
const DELIVERY_SCHEDULE = [
  {m:'Oct',scheduled:1,done:1},{m:'Nov',scheduled:2,done:0},{m:'Dec',scheduled:2,done:0},{m:'Jan',scheduled:1,done:0},{m:'Feb',scheduled:1,done:0},{m:'Mar',scheduled:1,done:0},
];
const TYPE_COLOR = { quarterly:'blue', annual:'green', spot:'teal', monthly:'indigo' };

export default function FarmerContractsPage() {
  const { toast } = useToast();
  const [contracts, setContracts] = useState(DEMO);
  const [tab, setTab] = useState('active');
  const [selected, setSelected] = useState(null);
  const [signing, setSigning] = useState(false);

  const active    = contracts.filter(c=>c.status==='active');
  const pending   = contracts.filter(c=>c.status==='pending_signature');
  const completed = contracts.filter(c=>c.status==='completed');

  const sign = async (c) => {
    setSigning(true);
    await new Promise(r=>setTimeout(r,800));
    setSigning(false);
    setContracts(p=>p.map(x=>x._id===c._id?{...x,status:'active',signedAt:new Date().toISOString()}:x));
    toast.success(`✅ Contract ${c.contractNumber} signed and activated!`);
    setSelected(null);
  };

  const totalContractValue = active.reduce((s,c)=>s+c.value,0);
  const nextDelivery = active.filter(c=>c.nextDelivery).sort((a,b)=>new Date(a.nextDelivery)-new Date(b.nextDelivery))[0];

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">📄 Contracts</h1><p className="text-sm text-[rgb(var(--c-muted))]">Forward contracts, annual supply agreements, and spot deals</p></div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Active Contracts" value={active.length} icon="📄" color="green" trendValue="+1" trend="up"/>
        <KPICard title="Pending Signature" value={pending.length} icon="✍️" color="amber" subtitle="Action needed"/>
        <KPICard title="Total Contract Value" value={`₦${(totalContractValue/1000000).toFixed(1)}M`} icon="💰" color="teal"/>
        <KPICard title="Next Delivery" value={nextDelivery?new Date(nextDelivery.nextDelivery).toLocaleDateString():'None'} icon="📅" color="blue" subtitle={nextDelivery?.buyer?.name}/>
      </div>

      {/* Pending signatures — banner */}
      {pending.length>0&&pending.map(c=>(
        <div key={c._id} className="bg-amber-50 dark:bg-amber-900/10 border-2 border-amber-300 dark:border-amber-700 rounded-2xl p-4 flex items-center justify-between gap-4 flex-wrap">
          <div>
            <p className="font-extrabold">✍️ Contract Awaiting Your Signature</p>
            <p className="text-sm text-amber-700">{c.title} · <strong>{c.buyer?.name}</strong> · ₦{Number(c.value).toLocaleString()}</p>
          </div>
          <div className="flex gap-2">
            <button onClick={()=>setSelected(c)} className="px-4 py-2 text-sm font-bold border border-amber-400 text-amber-700 rounded-xl hover:bg-amber-100 transition">Review Contract</button>
            <button onClick={()=>sign(c)} className="px-4 py-2 text-sm font-bold bg-green-600 text-white rounded-xl hover:bg-green-700 transition">✍️ Sign & Activate</button>
          </div>
        </div>
      ))}

      {/* Delivery schedule chart */}
      <DataCard title="📅 Delivery Schedule (Oct — Mar)">
        <ResponsiveContainer width="100%" height={120}>
          <BarChart data={DELIVERY_SCHEDULE}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)"/>
            <XAxis dataKey="m" tick={{fontSize:10}} axisLine={false} tickLine={false}/>
            <YAxis tick={{fontSize:9}} axisLine={false} tickLine={false} allowDecimals={false}/>
            <Tooltip contentStyle={{borderRadius:'10px',fontSize:'10px'}}/>
            <Bar dataKey="scheduled" fill="#3b82f6" radius={[4,4,0,0]} name="Scheduled"/>
            <Bar dataKey="done" fill="#10b981" radius={[4,4,0,0]} name="Completed"/>
          </BarChart>
        </ResponsiveContainer>
      </DataCard>

      <div className="flex gap-1.5 flex-wrap">
        {[['active',`✅ Active (${active.length})`],['pending_signature',`✍️ Pending (${pending.length})`],['completed',`✅ Completed (${completed.length})`],['all','All']].map(([v,l])=>(
          <button key={v} onClick={()=>setTab(v)} className={`px-3 py-1.5 text-xs font-bold rounded-xl transition ${tab===v?'bg-green-600 text-white':'border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>{l}</button>
        ))}
      </div>

      <div className="space-y-3">
        {(tab==='all'?contracts:contracts.filter(c=>c.status===tab)).map(c=>(
          <div key={c._id} className={`bg-[rgb(var(--c-surface))] rounded-2xl border-2 p-4 hover:shadow-md transition cursor-pointer ${c.status==='pending_signature'?'border-amber-300 dark:border-amber-700':c.status==='active'?'border-[rgb(var(--c-border))] hover:border-green-300':'border-[rgb(var(--c-border))]'}`} onClick={()=>setSelected(c)}>
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1 min-w-0 pr-2">
                <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                  <code className="text-[10px] font-mono font-bold text-green-700">{c.contractNumber}</code>
                  <Badge color={c.status==='active'?'green':c.status==='pending_signature'?'amber':c.status==='completed'?'teal':'gray'} dot size="xs">{c.status.replace(/_/g,' ')}</Badge>
                  <Badge color={TYPE_COLOR[c.type]||'gray'} size="xs" className="capitalize">{c.type}</Badge>
                </div>
                <p className="font-extrabold">{c.title}</p>
                <p className="text-[10px] text-[rgb(var(--c-muted))]">{c.buyer?.name} · {c.crop} · Grade {c.grade}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-xl font-extrabold text-green-600">₦{Number(c.value).toLocaleString()}</p>
                <p className="text-[9px] text-[rgb(var(--c-muted))]">{c.deliveryFrequency}</p>
              </div>
            </div>
            <div className="flex gap-2 items-center flex-wrap">
              {c.status==='active'&&<div className="flex-1"><div className="flex justify-between text-[9px] text-[rgb(var(--c-muted))] mb-1"><span>Delivery Progress</span><span>{c.deliveriesMade}/{c.totalDeliveries}</span></div><div className="w-full bg-[rgb(var(--c-bg))] rounded-full h-1.5"><div className="h-1.5 rounded-full bg-green-500 transition-all" style={{width:`${(c.deliveriesMade/c.totalDeliveries)*100}%`}}/></div></div>}
              {c.nextDelivery&&c.status==='active'&&<Badge color="blue" size="xs">📅 Next: {new Date(c.nextDelivery).toLocaleDateString()}</Badge>}
              {c.escrowAmount>0&&<Badge color="teal" size="xs">🔒 Escrow: ₦{(c.escrowAmount/1000).toFixed(0)}K</Badge>}
              {c.status==='pending_signature'&&<button onClick={e=>{e.stopPropagation();sign(c);}} className="px-3 py-1 text-[10px] font-bold bg-green-600 text-white rounded-xl hover:bg-green-700">✍️ Sign Now</button>}
            </div>
          </div>
        ))}
      </div>

      {/* ── Contract Detail Modal ── */}
      <Modal isOpen={!!selected} onClose={()=>setSelected(null)} title={selected?.contractNumber||''} size="xl"
        footer={selected?.status==='pending_signature'?(<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setSelected(null)}>Close</Button><Button onClick={()=>sign(selected)} loading={signing}>✍️ Sign & Activate Contract</Button></div>):(
          <div className="flex justify-end"><Button variant="secondary" onClick={()=>setSelected(null)}>Close</Button></div>
        )}>
        {selected && (
          <div className="space-y-4">
            <div className="flex gap-2 flex-wrap">
              <Badge color={selected.status==='active'?'green':selected.status==='pending_signature'?'amber':'gray'} dot>{selected.status.replace(/_/g,' ')}</Badge>
              <Badge color={TYPE_COLOR[selected.type]||'gray'} className="capitalize">{selected.type}</Badge>
            </div>
            <h2 className="text-lg font-extrabold">{selected.title}</h2>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
              {[['Buyer',selected.buyer?.name],['Email',selected.buyer?.email],['Phone',selected.buyer?.phone],['Crop',selected.crop],['Grade',selected.grade],['Price/Unit',`₦${Number(selected.pricePerUnit).toLocaleString()}/${selected.qtyUnit}`],['Qty/Delivery',`${selected.qtyPerDelivery} ${selected.qtyUnit}`],['Frequency',selected.deliveryFrequency],['Total Value',`₦${Number(selected.value).toLocaleString()}`],['Next Delivery',selected.nextDelivery?new Date(selected.nextDelivery).toLocaleDateString():'—'],['Contract End',new Date(selected.contractEndDate).toLocaleDateString()],['Signed',selected.signedAt?new Date(selected.signedAt).toLocaleDateString():'Awaiting'],['Escrow',selected.escrowAmount>0?`₦${Number(selected.escrowAmount).toLocaleString()}`:'None'],['Penalty/Day',selected.penaltyPerDay>0?`₦${Number(selected.penaltyPerDay).toLocaleString()}`:'None'],['Progress',`${selected.deliveriesMade}/${selected.totalDeliveries} deliveries`]].map(([k,v])=>(
                <div key={k} className="bg-[rgb(var(--c-bg))] rounded-xl p-2.5"><p className="text-[9px] text-[rgb(var(--c-muted))] uppercase tracking-wider mb-0.5">{k}</p><p className="font-bold text-sm capitalize">{v}</p></div>
              ))}
            </div>
            {selected.conditions&&(
              <div className="bg-green-50 dark:bg-green-900/10 border border-green-200 rounded-xl p-4">
                <p className="text-[9px] font-bold text-green-700 uppercase tracking-wider mb-1">📋 Delivery Conditions & Terms</p>
                <p className="text-sm">{selected.conditions}</p>
              </div>
            )}
            {selected.status==='active'&&(
              <div>
                <p className="text-xs font-bold text-[rgb(var(--c-muted))] mb-2 uppercase tracking-wider">Delivery Progress</p>
                <div className="flex gap-2 flex-wrap">
                  {Array.from({length:selected.totalDeliveries},(_, i)=>(
                    <div key={i} className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold border-2 ${i<selected.deliveriesMade?'bg-green-100 border-green-400 text-green-700':'border-[rgb(var(--c-border))] text-[rgb(var(--c-muted))]'}`}>{i<selected.deliveriesMade?'✅':i+1}</div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
