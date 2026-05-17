import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, DataCard, KPICard } from '../../components/ui/index.jsx';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';
import { v19Api } from '../../lib/roleApi.js';

const DEMO_FORECAST=[
  {month:'Nov 2024',crop:'Rice FARO 44',forecastQtyKg:1200,confidence:88,stockOnHand:800,gap:400,recommendedOrder:500,estimatedCost:2400000,trend:'rising'},
  {month:'Nov 2024',crop:'Dried Chilli',forecastQtyKg:240, confidence:82,stockOnHand:120,gap:120,recommendedOrder:180,estimatedCost:432000,trend:'stable'},
  {month:'Nov 2024',crop:'Irish Potato',forecastQtyKg:600, confidence:75,stockOnHand:200,gap:400,recommendedOrder:500,estimatedCost:375000,trend:'falling'},
  {month:'Dec 2024',crop:'Rice FARO 44',forecastQtyKg:1400,confidence:80,stockOnHand:300,gap:1100,recommendedOrder:1200,estimatedCost:5760000,trend:'rising'},
  {month:'Dec 2024',crop:'Dried Chilli',forecastQtyKg:280, confidence:74,stockOnHand:60, gap:220,recommendedOrder:250,estimatedCost:600000,trend:'stable'},
];
const HIST_DEMAND=[{m:'Jun',rice:1050,chilli:200,potato:450},{m:'Jul',rice:1100,chilli:210,potato:480},{m:'Aug',rice:1180,chilli:225,potato:510},{m:'Sep',rice:1120,chilli:215,potato:560},{m:'Oct',rice:1150,chilli:230,potato:590}];

export default function BuyerDemandPlannerPage() {
  const {toast}=useToast();
  const [forecast,setForecast]=useState(DEMO_FORECAST);
  const [loading,setLoading]=useState(false);
  const [planForm,setPlanForm]=useState({horizon:'2',crops:'Rice FARO 44,Dried Chilli,Irish Potato'});

  useEffect(()=>{ v19Api.demandForecast().then(r=>{if(r.data?.data?.forecast?.length)setForecast(r.data.data.forecast);}); },[]);

  const replan=async()=>{
    setLoading(true);
    const r=await v19Api.demandForecast();
    if(r.data?.data?.forecast?.length) setForecast(r.data.data.forecast);
    else toast.success('Forecast updated (using latest data).');
    setLoading(false);
  };

  const totalRecommended=forecast.filter(f=>f.month.includes('Nov')).reduce((s,f)=>s+f.estimatedCost,0);
  const highConfidence=forecast.filter(f=>f.confidence>=80).length;

  return (
    <div className="space-y-5 p-4 max-w-6xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-black">📅 Demand Planner</h1><p className="text-sm text-[rgb(var(--c-muted))]">Forecast future demand · Plan procurement ahead — v20 Ultimate</p></div>
        <Button size="sm" loading={loading} onClick={replan}>🔄 Refresh Forecast</Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Nov Procurement" value={`₦${(totalRecommended/1000000).toFixed(1)}M`} icon="📦" color="blue"   subtitle="Recommended spend"/>
        <KPICard title="High Confidence" value={`${highConfidence}/${forecast.length}`}         icon="🎯" color="green"  subtitle="≥80% confidence"/>
        <KPICard title="Gaps Identified" value={forecast.filter(f=>f.gap>0).length}              icon="⚠️" color="amber"  subtitle="Stock shortfalls"/>
        <KPICard title="Crops Tracked"  value={[...new Set(forecast.map(f=>f.crop))].length}    icon="🌾" color="purple"/>
      </div>

      <DataCard title="📊 Historical Demand (kg/month)">
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={HIST_DEMAND}><CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.5}/><XAxis dataKey="m" tick={{fontSize:10}}/><YAxis tick={{fontSize:9}} width={40}/><Tooltip/><Legend/>
            <Line type="monotone" dataKey="rice"   stroke="#10b981" strokeWidth={2} name="Rice"/>
            <Line type="monotone" dataKey="chilli" stroke="#f59e0b" strokeWidth={2} name="Chilli" strokeDasharray="4 4"/>
            <Line type="monotone" dataKey="potato" stroke="#6366f1" strokeWidth={2} name="Potato" strokeDasharray="2 2"/>
          </LineChart>
        </ResponsiveContainer>
      </DataCard>

      <div className="overflow-x-auto">
        <h2 className="font-bold text-sm mb-2">📋 Procurement Recommendations</h2>
        <table className="w-full text-sm">
          <thead><tr className="text-left text-[10px] uppercase text-[rgb(var(--c-muted))] border-b border-[rgb(var(--c-border))]">
            {['Month','Crop','Forecast','Stock','Gap','Rec. Order','Est. Cost','Confidence','Trend'].map(h=><th key={h} className="pb-2 pr-4 font-bold">{h}</th>)}
          </tr></thead>
          <tbody>
            {forecast.map((f,i)=>(
              <tr key={i} className={`border-b border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))] ${f.gap>0?'':'opacity-60'}`}>
                <td className="py-2.5 pr-4 font-medium whitespace-nowrap">{f.month}</td>
                <td className="py-2.5 pr-4 font-bold">{f.crop}</td>
                <td className="py-2.5 pr-4">{f.forecastQtyKg} kg</td>
                <td className="py-2.5 pr-4">{f.stockOnHand} kg</td>
                <td className="py-2.5 pr-4"><span className={f.gap>0?'text-red-600 font-bold':'text-green-600'}>{f.gap>0?`-${f.gap} kg`:'✓ OK'}</span></td>
                <td className="py-2.5 pr-4 font-semibold text-blue-600">{f.recommendedOrder} kg</td>
                <td className="py-2.5 pr-4 font-bold">₦{f.estimatedCost.toLocaleString()}</td>
                <td className="py-2.5 pr-4"><div className="flex items-center gap-1.5"><div className="w-10 h-1.5 bg-[rgb(var(--c-bg))] rounded-full"><div className={`h-full rounded-full ${f.confidence>=80?'bg-green-500':'bg-amber-400'}`} style={{width:`${f.confidence}%`}}/></div><span className="text-xs font-bold">{f.confidence}%</span></div></td>
                <td className="py-2.5"><Badge color={f.trend==='rising'?'green':f.trend==='falling'?'red':'gray'} size="xs">{f.trend==='rising'?'↑':f.trend==='falling'?'↓':'→'} {f.trend}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
