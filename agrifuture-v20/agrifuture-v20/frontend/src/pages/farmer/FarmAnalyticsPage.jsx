import { useState, useEffect } from 'react';
import { KPICard, DataCard, Badge, Tabs } from '../../components/ui/index.jsx';
import { AreaChart, Area, BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend, RadarChart, Radar, PolarGrid, PolarAngleAxis, PieChart, Pie, Cell } from 'recharts';
import { v19Api } from '../../lib/roleApi.js';

const SCORECARD_DEMO=[{subject:'Revenue',A:91},{subject:'Fulfilment',A:88},{subject:'Quality',A:94},{subject:'Delivery',A:84},{subject:'Satisfaction',A:92},{subject:'Sustainability',A:72}];
const CROP_PROFIT_DEMO=[
  {crop:'Rice FARO 44',planted:3000,harvested:2700,sold:2500,revenue:12000000,cost:4800000,profit:7200000,margin:60,roi:150,pricePerKg:4800,trend:'rising'},
  {crop:'Dried Chilli',planted:500,harvested:480,sold:460,revenue:1104000,cost:345000,profit:759000,margin:68.7,roi:220,pricePerKg:2400,trend:'stable'},
  {crop:'Irish Potato',planted:2000,harvested:1800,sold:1600,revenue:1200000,cost:600000,profit:600000,margin:50,roi:100,pricePerKg:750,trend:'falling'},
  {crop:'Moringa Leaf',planted:800,harvested:750,sold:700,revenue:840000,cost:210000,profit:630000,margin:75,roi:300,pricePerKg:1200,trend:'rising'},
];
const BUYERS_DEMO=[
  {name:'FoodMart PLC',orders:12,spend:2400000,lastOrder:'2024-10-15',avgOrder:200000,paymentRate:100},
  {name:'Kano Wholesale',orders:8,spend:1680000,lastOrder:'2024-10-12',avgOrder:210000,paymentRate:100},
  {name:'SpiceWorld',orders:5,spend:900000,lastOrder:'2024-10-08',avgOrder:180000,paymentRate:100},
  {name:"Mama's Kitchen",orders:4,spend:376000,lastOrder:'2024-10-05',avgOrder:94000,paymentRate:100},
];
const REV_DEMO=[{m:'May',revenue:1248000,orders:9},{m:'Jun',revenue:1680000,orders:12},{m:'Jul',revenue:1456000,orders:11},{m:'Aug',revenue:2184000,orders:16},{m:'Sep',revenue:1920000,orders:14},{m:'Oct',revenue:2592000,orders:18}];
const FORECAST_DEMO=[{month:'Nov 2024',projected:2800000,low:2100000,high:3500000,confidence:82},{month:'Dec 2024',projected:3200000,low:2400000,high:4000000,confidence:75},{month:'Jan 2025',projected:2400000,low:1800000,high:3200000,confidence:68}];
const MIX=[{name:'Rice FARO 44',value:7200000,color:'#10b981'},{name:'Dried Chilli',value:2640000,color:'#f59e0b'},{name:'Moringa',value:840000,color:'#6366f1'},{name:'Irish Potato',value:400000,color:'#f87171'}];

export default function FarmAnalyticsPage() {
  const [tab,setTab]=useState('overview');
  const [perf,setPerf]=useState({totalRevenue:11080000,totalOrders:80,avgOrderValue:138500,avgRating:4.9,revenueByMonth:REV_DEMO});
  const [scorecard,setScorecard]=useState({overall:87,grade:'B+',categories:[{name:'Revenue Growth',score:91,trend:'+12%',color:'green',insight:'On track for ₦15M annual target.'},{name:'Order Fulfilment',score:88,trend:'+3%',color:'green',insight:'Avg fulfilment time: 2.1 days.'},{name:'Quality Score',score:94,trend:'0%',color:'green',insight:'Zero quality disputes this quarter.'},{name:'Delivery On-Time',score:84,trend:'-2%',color:'amber',insight:'3 delayed shipments Oct.'},{name:'Buyer Satisfaction',score:92,trend:'+5%',color:'green',insight:'4.9★ avg buyer rating.'},{name:'Sustainability',score:72,trend:'+8%',color:'amber',insight:'Carbon footprint reducing.'}]});
  const [crops,setCrops]=useState(CROP_PROFIT_DEMO);
  const [buyers,setBuyers]=useState(BUYERS_DEMO);

  useEffect(()=>{
    v19Api.farmPerf().then(r=>{if(r.data?.data)setPerf(r.data.data);});
    v19Api.farmScorecard().then(r=>{if(r.data?.data)setScorecard(r.data.data);});
    v19Api.cropProfit().then(r=>{if(r.data?.data?.crops?.length)setCrops(r.data.data.crops);});
    v19Api.buyerInsights().then(r=>{if(r.data?.data?.buyers?.length)setBuyers(r.data.data.buyers);});
  },[]);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">📊 Farm Analytics</h1><p className="text-sm text-[rgb(var(--c-muted))]">Performance · Profitability · Forecasts — v20 Ultimate</p></div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-4 text-white"><p className="text-xs font-semibold opacity-80 mb-1">Total Revenue (YTD)</p><p className="text-2xl font-extrabold">₦{((perf.totalRevenue||11080000)/1000000).toFixed(1)}M</p><p className="text-xs mt-1 text-green-200">↑ +12% vs last year</p></div>
        <KPICard title="Total Orders"    value={perf.totalOrders||80}   icon="📋" color="blue"   subtitle="All time"/>
        <KPICard title="Avg Order Value" value={`₦${((perf.avgOrderValue||138500)/1000).toFixed(0)}K`} icon="💰" color="teal"/>
        <KPICard title="Farm Score"      value={`${scorecard.overall}/100`} icon="🏆" color="purple" subtitle={`Grade: ${scorecard.grade}`}/>
      </div>

      <Tabs tabs={[{value:'overview',label:'📊 Overview'},{value:'crops',label:'🌾 Crop Profit'},{value:'buyers',label:'🛍️ Buyers'},{value:'scorecard',label:'🏆 Scorecard'},{value:'forecast',label:'🔮 Forecast'}]} active={tab} onChange={setTab}/>

      {tab==='overview'&&(
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="📈 Monthly Revenue">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={perf.revenueByMonth||REV_DEMO}><defs><linearGradient id="rg2" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/><stop offset="95%" stopColor="#10b981" stopOpacity={0}/></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.5}/><XAxis dataKey="m" tick={{fontSize:10}}/><YAxis tickFormatter={v=>`₦${(v/1000000).toFixed(1)}M`} tick={{fontSize:9}} width={52}/><Tooltip formatter={v=>[`₦${v.toLocaleString()}`,'Revenue']}/>
                <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} fill="url(#rg2)"/>
              </AreaChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="🥧 Revenue by Crop">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart><Pie data={MIX} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label={({name,percent})=>`${name.split(' ')[0]} ${(percent*100).toFixed(0)}%`} labelLine={false} fontSize={9}>
                {MIX.map((e,i)=><Cell key={i} fill={e.color}/>)}
              </Pie><Tooltip formatter={v=>`₦${v.toLocaleString()}`}/></PieChart>
            </ResponsiveContainer>
          </DataCard>
        </div>
      )}

      {tab==='crops'&&(
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-[10px] uppercase text-[rgb(var(--c-muted))] border-b border-[rgb(var(--c-border))]">
              {['Crop','Revenue','Cost','Profit','Margin','ROI','₦/kg','Trend'].map(h=><th key={h} className="pb-2 pr-4 font-bold">{h}</th>)}
            </tr></thead>
            <tbody>
              {crops.map(c=>(
                <tr key={c.crop} className="border-b border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]">
                  <td className="py-2.5 pr-4 font-bold">{c.crop}</td>
                  <td className="py-2.5 pr-4 font-semibold text-green-600">₦{(c.revenue/1000000).toFixed(2)}M</td>
                  <td className="py-2.5 pr-4 text-red-500">₦{(c.cost/1000000).toFixed(2)}M</td>
                  <td className="py-2.5 pr-4 font-bold">₦{(c.profit/1000000).toFixed(2)}M</td>
                  <td className="py-2.5 pr-4"><div className="flex items-center gap-2"><div className="w-16 h-1.5 bg-[rgb(var(--c-bg))] rounded-full"><div className="h-full rounded-full bg-green-500" style={{width:`${c.margin}%`}}/></div><span className="text-xs">{c.margin}%</span></div></td>
                  <td className="py-2.5 pr-4 font-bold text-purple-600">{c.roi}%</td>
                  <td className="py-2.5 pr-4">₦{c.pricePerKg.toLocaleString()}</td>
                  <td className="py-2.5"><Badge color={c.trend==='rising'?'green':c.trend==='falling'?'red':'gray'} size="xs">{c.trend==='rising'?'↑':c.trend==='falling'?'↓':'→'} {c.trend}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab==='buyers'&&(
        <DataCard title="🛍️ Top Buyer Insights">
          <div className="space-y-3">
            {buyers.map((b,i)=>(
              <div key={b.name} className="flex items-center gap-4 p-3 rounded-xl border border-[rgb(var(--c-border))] hover:border-green-200 transition">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white font-black text-xs shrink-0">#{i+1}</div>
                <div className="flex-1 min-w-0"><p className="font-semibold text-sm truncate">{b.name}</p><p className="text-xs text-[rgb(var(--c-muted))]">{b.orders} orders · Last: {b.lastOrder}</p></div>
                <div className="text-right shrink-0">
                  <p className="font-bold text-green-600">₦{(b.spend/1000000).toFixed(2)}M</p>
                  <p className="text-[10px] text-[rgb(var(--c-muted))]">Avg ₦{((b.avgOrder||0)/1000).toFixed(0)}K/order</p>
                </div>
                <Badge color="green" size="xs">💳 {b.paymentRate}%</Badge>
              </div>
            ))}
          </div>
        </DataCard>
      )}

      {tab==='scorecard'&&(
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="🏆 Performance Radar">
            <ResponsiveContainer width="100%" height={240}><RadarChart data={SCORECARD_DEMO}><PolarGrid/><PolarAngleAxis dataKey="subject" tick={{fontSize:10}}/><Radar name="Score" dataKey="A" stroke="#10b981" fill="#10b981" fillOpacity={0.25} strokeWidth={2}/><Tooltip/></RadarChart></ResponsiveContainer>
          </DataCard>
          <DataCard title="📋 Category Breakdown">
            <div className="space-y-2 py-2">
              {scorecard.categories?.map(c=>(
                <div key={c.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span>{c.name}</span>
                    <div className="flex items-center gap-2"><Badge color={c.color} size="xs">{c.trend}</Badge><span className={`font-bold ${c.color==='green'?'text-green-600':'text-amber-600'}`}>{c.score}</span></div>
                  </div>
                  <div className="h-1.5 bg-[rgb(var(--c-bg))] rounded-full"><div className={`h-full rounded-full ${c.color==='green'?'bg-green-500':'bg-amber-400'}`} style={{width:`${c.score}%`}}/></div>
                  <p className="text-[10px] text-[rgb(var(--c-muted))] ml-0.5">{c.insight}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-xl text-center"><p className="text-sm font-black text-green-700 dark:text-green-300">Overall: {scorecard.overall}/100 · Grade <span className="text-xl">{scorecard.grade}</span></p></div>
          </DataCard>
        </div>
      )}

      {tab==='forecast'&&(
        <DataCard title="🔮 Revenue Forecast">
          <div className="space-y-3">
            {FORECAST_DEMO.map(f=>(
              <div key={f.month} className="p-4 rounded-xl border border-[rgb(var(--c-border))] flex items-center gap-4">
                <div className="w-24 shrink-0"><p className="text-xs font-bold">{f.month}</p><div className="flex items-center gap-1 mt-1"><div className="w-16 h-1.5 bg-[rgb(var(--c-bg))] rounded-full"><div className="h-full rounded-full bg-purple-500" style={{width:`${f.confidence}%`}}/></div><span className="text-[9px] text-[rgb(var(--c-muted))]">{f.confidence}%</span></div></div>
                <div className="flex-1">
                  <p className="text-lg font-black text-green-600">₦{(f.projected/1000000).toFixed(1)}M<span className="text-xs font-normal text-[rgb(var(--c-muted))] ml-2">projected</span></p>
                  <p className="text-xs text-[rgb(var(--c-muted))]">Range: ₦{(f.low/1000000).toFixed(1)}M – ₦{(f.high/1000000).toFixed(1)}M</p>
                </div>
                <Badge color="purple" size="xs">{f.confidence}% confidence</Badge>
              </div>
            ))}
          </div>
        </DataCard>
      )}
    </div>
  );
}
