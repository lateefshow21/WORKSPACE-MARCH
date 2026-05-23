import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, DataCard, KPICard, Modal, Tabs } from '../../components/ui/index.jsx';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import { v19Api } from '../../lib/roleApi.js';

const PRICES=[
  {crop:'Rice (FARO 44)',category:'grain',   pricePerKg:4800,weekChange:+6.2,monthChange:+9.8,demand:'high',  supply:'moderate',marketCentre:'Abuja',forecast:'rising'},
  {crop:'Dried Red Chilli',category:'spice', pricePerKg:2400,weekChange:+2.1,monthChange:+5.4,demand:'high',  supply:'low',     marketCentre:'Kano',  forecast:'rising'},
  {crop:'Irish Potato',  category:'vegetable',pricePerKg:750, weekChange:-3.2,monthChange:-1.8,demand:'medium',supply:'high',    marketCentre:'Jos',   forecast:'stable'},
  {crop:'Moringa Leaf',  category:'herbs',    pricePerKg:1200,weekChange:+8.4,monthChange:+14.2,demand:'high', supply:'low',    marketCentre:'Abuja', forecast:'rising'},
  {crop:'Soybean',       category:'legume',   pricePerKg:680, weekChange:+1.2,monthChange:+3.6,demand:'medium',supply:'moderate',marketCentre:'Kano', forecast:'stable'},
  {crop:'Fresh Tomato',  category:'vegetable',pricePerKg:1100,weekChange:-5.8,monthChange:-8.2,demand:'low',   supply:'high',    marketCentre:'Lagos', forecast:'falling'},
];
const OPPORTUNITIES=[
  {_id:'op1',buyer:'FoodMart PLC',   crop:'Rice FARO 44',qty:500,pricePerKg:4650,totalValue:2325000,deadline:'Oct 25',notes:'Monthly supply — potential long-term contract',status:'open'},
  {_id:'op2',buyer:'SpiceWorld Export',crop:'Dried Chilli',qty:1000,pricePerKg:2350,totalValue:2350000,deadline:'Nov 1',notes:'Export grade required. 3-month contract.',status:'open'},
  {_id:'op3',buyer:'HealthVeg Stores',crop:'Moringa Leaf',qty:200,pricePerKg:1150,totalValue:230000,deadline:'Oct 20',notes:'Organic certification required.',status:'open'},
];
const FORECAST_DATA=[{m:'Oct',rice:4800,chilli:2400,moringa:1200},{m:'Nov',rice:4950,chilli:2500,moringa:1300},{m:'Dec',rice:5100,chilli:2600,moringa:1400},{m:'Jan',rice:4800,chilli:2400,moringa:1350}];

export default function FarmerMarketPage() {
  const {toast}=useToast();
  const [tab,setTab]=useState('prices');
  const [prices,setPrices]=useState(PRICES);
  const [opportunities,setOpportunities]=useState(OPPORTUNITIES);
  const [respondModal,setRespondModal]=useState(null);
  const [respondMsg,setRespondMsg]=useState('');
  const [saving,setSaving]=useState(false);

  useEffect(()=>{
    v19Api.marketPrices().then(r=>{if(r.data?.data?.prices?.length)setPrices(r.data.data.prices);});
    v19Api.buyerOps().then(r=>{if(r.data?.data?.opportunities?.length)setOpportunities(r.data.data.opportunities);});
  },[]);

  const respond=async()=>{
    if(!respondModal||!respondMsg) return toast.error('Message required.');
    setSaving(true);
    await v19Api.respondOp(respondModal._id,{message:respondMsg,interested:true});
    setOpportunities(p=>p.map(o=>o._id===respondModal._id?{...o,status:'responded'}:o));
    toast.success('✅ Response sent to buyer!'); setRespondModal(null); setRespondMsg(''); setSaving(false);
  };

  const inp="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-green-500/30 transition";

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">📈 Market Intelligence</h1><p className="text-sm text-[rgb(var(--c-muted))]">Live prices · Buyer opportunities · Price forecasts — v20 Ultimate</p></div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Rising Crops"   value={prices.filter(p=>p.forecast==='rising').length}  icon="📈" color="green"  subtitle="Good time to sell"/>
        <KPICard title="Falling Crops"  value={prices.filter(p=>p.forecast==='falling').length} icon="📉" color="red"    subtitle="Hold if possible"/>
        <KPICard title="Open Opps."     value={opportunities.filter(o=>o.status==='open').length} icon="🎯" color="blue" subtitle="Buyer requests"/>
        <KPICard title="Top Price Today"value={`₦${Math.max(...prices.map(p=>p.pricePerKg)).toLocaleString()}/kg`} icon="💰" color="amber" subtitle={prices.find(p=>p.pricePerKg===Math.max(...prices.map(x=>x.pricePerKg)))?.crop}/>
      </div>

      <Tabs tabs={[{value:'prices',label:'💹 Live Prices'},{value:'opportunities',label:'🎯 Buyer Opps.'},{value:'forecast',label:'🔮 Forecast'}]} active={tab} onChange={setTab}/>

      {tab==='prices'&&(
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-[10px] uppercase text-[rgb(var(--c-muted))] border-b border-[rgb(var(--c-border))]">
              {['Crop','Category','Price/kg','7-day','30-day','Demand','Supply','Centre','Outlook'].map(h=><th key={h} className="pb-2 pr-4 font-bold">{h}</th>)}
            </tr></thead>
            <tbody>
              {prices.map(p=>(
                <tr key={p.crop} className="border-b border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))] transition">
                  <td className="py-2.5 pr-4 font-bold whitespace-nowrap">{p.crop}</td>
                  <td className="py-2.5 pr-4"><Badge color="gray" size="xs">{p.category}</Badge></td>
                  <td className="py-2.5 pr-4 font-black text-green-600">₦{p.pricePerKg.toLocaleString()}</td>
                  <td className="py-2.5 pr-4"><span className={`font-semibold ${p.weekChange>=0?'text-green-600':'text-red-500'}`}>{p.weekChange>=0?'+':''}{p.weekChange}%</span></td>
                  <td className="py-2.5 pr-4"><span className={`font-semibold ${p.monthChange>=0?'text-green-600':'text-red-500'}`}>{p.monthChange>=0?'+':''}{p.monthChange}%</span></td>
                  <td className="py-2.5 pr-4"><Badge color={p.demand==='high'?'green':p.demand==='low'?'red':'amber'} size="xs">{p.demand}</Badge></td>
                  <td className="py-2.5 pr-4"><Badge color={p.supply==='low'?'green':p.supply==='high'?'red':'amber'} size="xs">{p.supply}</Badge></td>
                  <td className="py-2.5 pr-4 text-[rgb(var(--c-muted))]">{p.marketCentre}</td>
                  <td className="py-2.5"><Badge color={p.forecast==='rising'?'green':p.forecast==='falling'?'red':'gray'} size="xs">{p.forecast==='rising'?'↑':p.forecast==='falling'?'↓':'→'} {p.forecast}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab==='opportunities'&&(
        <div className="space-y-3">
          {opportunities.map(o=>(
            <div key={o._id} className={`p-4 rounded-2xl border-2 transition ${o.status==='responded'?'border-green-300 bg-green-50/30 dark:bg-green-900/10':'border-[rgb(var(--c-border))] hover:border-blue-200'}`}>
              <div className="flex flex-wrap items-start justify-between gap-3 mb-2">
                <div>
                  <div className="flex items-center gap-2 mb-1"><span className="font-bold">{o.buyer}</span><Badge color={o.status==='responded'?'green':'blue'} size="xs">{o.status}</Badge></div>
                  <p className="text-sm text-[rgb(var(--c-muted))]">{o.crop} · {o.qty} kg requested</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-black text-green-600">₦{o.pricePerKg.toLocaleString()}<span className="text-xs font-normal ml-1">/kg</span></p>
                  <p className="text-xs text-[rgb(var(--c-muted))]">Total: ₦{o.totalValue.toLocaleString()} · Due: {o.deadline}</p>
                </div>
              </div>
              {o.notes&&<p className="text-xs text-[rgb(var(--c-muted))] italic mb-2">"{o.notes}"</p>}
              {o.status==='open'&&<Button size="sm" onClick={()=>{setRespondModal(o);setRespondMsg('');}}>📩 Express Interest</Button>}
            </div>
          ))}
          {opportunities.filter(o=>o.status==='open').length===0&&<div className="text-center py-10 text-[rgb(var(--c-muted))]"><div className="text-4xl mb-2">🎯</div><p>No open buyer opportunities right now.</p></div>}
        </div>
      )}

      {tab==='forecast'&&(
        <DataCard title="🔮 3-Month Price Forecast">
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={FORECAST_DATA}><CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.5}/><XAxis dataKey="m" tick={{fontSize:10}}/><YAxis tick={{fontSize:9}} width={50}/><Tooltip formatter={v=>`₦${v.toLocaleString()}/kg`}/><Legend/>
              <Line type="monotone" dataKey="rice"   stroke="#10b981" strokeWidth={2.5} name="Rice FARO 44" dot={{r:4}}/>
              <Line type="monotone" dataKey="chilli" stroke="#f59e0b" strokeWidth={2.5} name="Dried Chilli"  dot={{r:4}} strokeDasharray="5 5"/>
              <Line type="monotone" dataKey="moringa"stroke="#6366f1" strokeWidth={2.5} name="Moringa Leaf"  dot={{r:4}} strokeDasharray="3 3"/>
            </LineChart>
          </ResponsiveContainer>
          <div className="grid grid-cols-3 gap-3 mt-4">
            {[{crop:'Rice FARO 44',trend:'↑ +6.3%',advice:'Rising demand. Good time to store and sell in Dec.',color:'green'},{crop:'Dried Chilli',trend:'↑ +8.3%',advice:'Export season. Secure buyers now at current rates.',color:'green'},{crop:'Moringa',trend:'↑ +16.7%',advice:'Health food demand rising. Expand production if possible.',color:'green'}].map(t=>(
              <div key={t.crop} className="p-3 bg-[rgb(var(--c-bg))] rounded-xl text-xs">
                <p className="font-bold mb-0.5">{t.crop}</p>
                <p className={`font-bold ${t.color==='green'?'text-green-600':'text-red-500'}`}>{t.trend} (3mo)</p>
                <p className="text-[rgb(var(--c-muted))] mt-0.5">💡 {t.advice}</p>
              </div>
            ))}
          </div>
        </DataCard>
      )}

      <Modal isOpen={!!respondModal} onClose={()=>setRespondModal(null)} title={`📩 Express Interest — ${respondModal?.buyer}`} size="sm">
        {respondModal&&(
          <div className="space-y-3">
            <div className="p-3 bg-[rgb(var(--c-bg))] rounded-xl text-sm">
              <p><strong>{respondModal.crop}</strong> · {respondModal.qty} kg · ₦{respondModal.pricePerKg.toLocaleString()}/kg</p>
              <p className="text-[rgb(var(--c-muted))] mt-0.5">Total value: ₦{respondModal.totalValue.toLocaleString()}</p>
            </div>
            <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Your Message *</label><textarea className={inp} rows={4} value={respondMsg} onChange={e=>setRespondMsg(e.target.value)} placeholder={`Hi, I can supply ${respondModal.qty}kg of ${respondModal.crop}. My farm is certified and the crop is ready for delivery...`}/></div>
            <div className="flex gap-2 justify-end"><Button variant="secondary" size="sm" onClick={()=>setRespondModal(null)}>Cancel</Button><Button size="sm" loading={saving} onClick={respond}>📩 Send Response</Button></div>
          </div>
        )}
      </Modal>
    </div>
  );
}
