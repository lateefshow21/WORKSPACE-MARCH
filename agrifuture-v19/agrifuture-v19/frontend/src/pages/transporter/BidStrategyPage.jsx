import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, DataCard, KPICard, Tabs } from '../../components/ui/index.jsx';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend, LineChart, Line } from 'recharts';
import { v19Api } from '../../lib/roleApi.js';

const DEMO_RATES=[
  {route:'Nasarawa → Lagos',     distKm:930,avgBid:62000,minBid:48000,maxBid:78000,winRate:68,jobs:8, avgLoadKg:8500,seasonality:'normal'},
  {route:'Kano → Abuja',         distKm:340,avgBid:28000,minBid:22000,maxBid:38000,winRate:74,jobs:5, avgLoadKg:5200,seasonality:'normal'},
  {route:'Lagos → Port Harcourt',distKm:650,avgBid:49000,minBid:40000,maxBid:62000,winRate:60,jobs:4, avgLoadKg:7800,seasonality:'high'},
  {route:'Ibadan → Abuja',       distKm:500,avgBid:38000,minBid:30000,maxBid:50000,winRate:72,jobs:3, avgLoadKg:4500,seasonality:'normal'},
  {route:'Jos → Lagos',          distKm:780,avgBid:55000,minBid:42000,maxBid:70000,winRate:58,jobs:6, avgLoadKg:9000,seasonality:'peak'},
];
const MONTHLY=[{m:'May',bids:18,won:10},{m:'Jun',bids:22,won:14},{m:'Jul',bids:20,won:12},{m:'Aug',bids:28,won:18},{m:'Sep',bids:24,won:14},{m:'Oct',bids:36,won:20}];
const RECS=[
  {route:'Nasarawa → Lagos',     suggestedBid:58000,rationale:'6% below avg wins 70%+ of jobs. High demand season.',confidence:'high',  expectedWinRate:71},
  {route:'Kano → Abuja',         suggestedBid:25000,rationale:'Low competition. Bid 10% below avg for fast wins.',confidence:'medium',expectedWinRate:78},
  {route:'Lagos → Port Harcourt',suggestedBid:46000,rationale:'Competitive route. Bid at market rate.',           confidence:'medium',expectedWinRate:62},
  {route:'Jos → Lagos',          suggestedBid:51000,rationale:'Peak season demand. Can bid closer to max.',        confidence:'low',   expectedWinRate:54},
];
const CONF_COLORS={high:'green',medium:'amber',low:'gray'};

export default function BidStrategyPage() {
  const {toast}=useToast();
  const [tab,setTab]=useState('market');
  const [rates,setRates]=useState(DEMO_RATES);
  const [stats,setStats]=useState({totalBids:148,won:88,winRate:59.5,avgMargin:8.4,totalEarned:3696000,monthly:MONTHLY,byRoute:[{route:'Nasarawa→Lagos',bids:42,won:28,winRate:66.7},{route:'Kano→Abuja',bids:30,won:22,winRate:73.3},{route:'Lagos→PH',bids:28,won:16,winRate:57.1}]});
  const [recs,setRecs]=useState(RECS);
  const [simForm,setSimForm]=useState({route:'',bidAmount:'',loadKg:'5000'});
  const [simResult,setSimResult]=useState(null);
  const [simulating,setSimulating]=useState(false);

  useEffect(()=>{
    v19Api.bidMarketRates().then(r=>{if(r.data?.data?.routes?.length)setRates(r.data.data.routes);});
    v19Api.bidWinStats().then(r=>{if(r.data?.data)setStats(r.data.data);});
    v19Api.bidRecs().then(r=>{if(r.data?.data?.recs?.length)setRecs(r.data.data.recs);});
  },[]);

  const simulate=async()=>{
    if(!simForm.route||!simForm.bidAmount) return toast.error('Route and bid required.');
    setSimulating(true);
    const r=await v19Api.bidSimulate(simForm);
    if(r.data?.data) setSimResult(r.data.data);
    setSimulating(false);
  };

  const inp="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-amber-500/30 transition";
  const F=({label,children})=>(<div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">{label}</label>{children}</div>);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">🎯 Bid Strategy</h1><p className="text-sm text-[rgb(var(--c-muted))]">Market rates · Win analysis · Smart bid simulator — v19 Platinum</p></div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Win Rate"     value={`${stats.winRate}%`} icon="🏆" color="green"  subtitle={`${stats.won}/${stats.totalBids} bids won`}/>
        <KPICard title="Avg Margin"   value={`${stats.avgMargin}%`} icon="💰" color="blue"  subtitle="Net profit per job"/>
        <KPICard title="Total Earned" value={`₦${((stats.totalEarned||0)/1000000).toFixed(1)}M`} icon="💸" color="purple" subtitle="From bids won"/>
        <KPICard title="Active Routes"value={rates.length} icon="🗺️" color="amber" subtitle="Tracked markets"/>
      </div>

      <Tabs tabs={[{value:'market',label:'📊 Market Rates'},{value:'stats',label:'🏆 Win Stats'},{value:'recs',label:'💡 Recs'},{value:'sim',label:'🎮 Simulator'}]} active={tab} onChange={setTab}/>

      {tab==='market'&&(
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-[10px] uppercase text-[rgb(var(--c-muted))] border-b border-[rgb(var(--c-border))]">
              {['Route','Dist.','Avg Bid','Min','Max','Win Rate','Avg Load','Season'].map(h=><th key={h} className="pb-2 pr-4 font-bold">{h}</th>)}
            </tr></thead>
            <tbody>
              {rates.map(r=>(
                <tr key={r.route} className="border-b border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))] transition">
                  <td className="py-2.5 pr-4 font-bold whitespace-nowrap">{r.route}</td>
                  <td className="py-2.5 pr-4 text-[rgb(var(--c-muted))]">{r.distKm} km</td>
                  <td className="py-2.5 pr-4 font-semibold text-green-600">₦{r.avgBid.toLocaleString()}</td>
                  <td className="py-2.5 pr-4 text-[rgb(var(--c-muted))]">₦{r.minBid.toLocaleString()}</td>
                  <td className="py-2.5 pr-4 text-[rgb(var(--c-muted))]">₦{r.maxBid.toLocaleString()}</td>
                  <td className="py-2.5 pr-4"><div className="flex items-center gap-2"><div className="w-12 h-1.5 bg-[rgb(var(--c-bg))] rounded-full"><div className="h-full rounded-full bg-amber-400" style={{width:`${r.winRate}%`}}/></div><span className="text-xs font-bold">{r.winRate}%</span></div></td>
                  <td className="py-2.5 pr-4 text-[rgb(var(--c-muted))]">{(r.avgLoadKg/1000).toFixed(1)}t</td>
                  <td className="py-2.5"><Badge color={r.seasonality==='peak'?'red':r.seasonality==='high'?'amber':'green'} size="xs">{r.seasonality}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab==='stats'&&(
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="📈 Monthly Bids vs Wins">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={stats.monthly||MONTHLY}><CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.5}/><XAxis dataKey="m" tick={{fontSize:10}}/><YAxis tick={{fontSize:10}}/><Tooltip/><Legend/>
                <Bar dataKey="bids" fill="#e5e7eb" radius={[4,4,0,0]} name="Total Bids"/>
                <Bar dataKey="won"  fill="#f59e0b" radius={[4,4,0,0]} name="Won"/>
              </BarChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="🗺️ Win Rate by Route">
            <div className="space-y-3 pt-2">
              {(stats.byRoute||[]).map(r=>(
                <div key={r.route} className="flex items-center gap-3">
                  <span className="text-xs w-28 shrink-0 truncate">{r.route}</span>
                  <div className="flex-1 h-2 bg-[rgb(var(--c-bg))] rounded-full overflow-hidden"><div className="h-full rounded-full bg-amber-400" style={{width:`${r.winRate}%`}}/></div>
                  <span className="text-xs font-bold w-12 text-right">{r.winRate}%</span>
                  <span className="text-[10px] text-[rgb(var(--c-muted))] w-16">{r.won}/{r.bids} bids</span>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {tab==='recs'&&(
        <div className="space-y-3">
          {recs.map((r,i)=>(
            <div key={i} className="p-4 rounded-2xl border border-[rgb(var(--c-border))] hover:shadow-sm transition">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1"><span className="font-bold">{r.route}</span><Badge color={CONF_COLORS[r.confidence]||'gray'} size="xs">{r.confidence} confidence</Badge></div>
                  <p className="text-sm text-[rgb(var(--c-muted))] mb-2">{r.rationale}</p>
                  <div className="flex items-center gap-3 text-xs">
                    <span>Expected win rate: <strong className="text-green-600">{r.expectedWinRate}%</strong></span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xl font-black text-amber-600">₦{r.suggestedBid.toLocaleString()}</p>
                  <p className="text-[10px] text-[rgb(var(--c-muted))]">Suggested bid</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab==='sim'&&(
        <DataCard title="🎮 Bid Simulator">
          <p className="text-sm text-[rgb(var(--c-muted))] mb-4">Enter a route and bid amount to predict your win probability and estimated profit.</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
            <F label="Route"><input className={inp} value={simForm.route} onChange={e=>setSimForm(f=>({...f,route:e.target.value}))} placeholder="e.g. Kano → Abuja"/></F>
            <F label="Your Bid (₦)"><input className={inp} type="number" value={simForm.bidAmount} onChange={e=>setSimForm(f=>({...f,bidAmount:e.target.value}))} placeholder="28000"/></F>
            <F label="Cargo Weight (kg)"><input className={inp} type="number" value={simForm.loadKg} onChange={e=>setSimForm(f=>({...f,loadKg:e.target.value}))} placeholder="5000"/></F>
          </div>
          <Button loading={simulating} onClick={simulate}>🎮 Simulate Bid</Button>
          {simResult&&(
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className={`p-4 rounded-2xl border-2 text-center ${simResult.winProbability>=60?'border-green-400 bg-green-50 dark:bg-green-900/10':'border-amber-400 bg-amber-50 dark:bg-amber-900/10'}`}>
                <p className={`text-3xl font-black ${simResult.winProbability>=60?'text-green-600':'text-amber-600'}`}>{simResult.winProbability}%</p>
                <p className="text-xs text-[rgb(var(--c-muted))] mt-1">Win Probability</p>
              </div>
              <div className="p-4 rounded-2xl border border-[rgb(var(--c-border))] text-center">
                <p className="text-2xl font-black text-green-600">₦{(simResult.estimatedProfit||0).toLocaleString()}</p>
                <p className="text-xs text-[rgb(var(--c-muted))] mt-1">Est. Profit</p>
              </div>
              <div className="p-4 rounded-2xl border border-[rgb(var(--c-border))] text-center">
                <p className="text-2xl font-black">{simResult.margin}%</p>
                <p className="text-xs text-[rgb(var(--c-muted))] mt-1">Margin</p>
              </div>
              <div className="p-4 rounded-2xl border border-[rgb(var(--c-border))] text-center col-span-1">
                <p className="text-xs font-semibold text-[rgb(var(--c-muted))]">Recommendation</p>
                <p className={`text-sm font-bold mt-1 ${simResult.winProbability>=60?'text-green-600':'text-amber-600'}`}>{simResult.recommendation}</p>
              </div>
            </div>
          )}
        </DataCard>
      )}
    </div>
  );
}
