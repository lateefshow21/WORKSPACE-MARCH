import { useState, useEffect } from 'react';
import { DataCard, KPICard, Badge } from '../../components/ui/index.jsx';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line, ScatterChart, Scatter, ZAxis } from 'recharts';

const api = (url) => { const t=localStorage.getItem('agri_token'); return fetch(url,{headers:{Authorization:`Bearer ${t}`}}).then(r=>r.json()).catch(()=>({})); };

const MARKET_RATES = [
  {from:'Nasarawa',to:'FCT',km:85,avg:52000,min:38000,max:72000,jobs:28,myAvg:65000,winRate:67},
  {from:'Plateau',to:'FCT',km:320,avg:88000,min:65000,max:125000,jobs:14,myAvg:94000,winRate:43},
  {from:'Benue',to:'Lagos',km:850,avg:182000,min:140000,max:240000,jobs:6,myAvg:195000,winRate:33},
  {from:'Kano',to:'Lagos',km:1050,avg:225000,min:180000,max:280000,jobs:4,myAvg:null,winRate:null},
  {from:'Nasarawa',to:'Kano',km:420,avg:108000,min:82000,max:145000,jobs:9,myAvg:115000,winRate:55},
];
const WIN_MONTHLY = [
  {m:'May',bids:5,won:3},{m:'Jun',bids:7,won:4},{m:'Jul',bids:6,won:3},
  {m:'Aug',bids:8,won:5},{m:'Sep',bids:7,won:4},{m:'Oct',bids:5,won:2},
];
const RECS = [
  {type:'pricing',icon:'💲',title:'Lower Nasarawa→FCT bids by ₦5-8K',desc:'Your avg ₦65K is 25% above market ₦52K. Dropping to ₦55-58K could push win rate 67% → 80%+.',impact:'+₦48K/mo',priority:'high'},
  {type:'route',icon:'🗺️',title:'Explore Kano→Lagos corridor',desc:'High-value route with ₦225K avg, only 4 transporters active. Your trucks qualify.',impact:'+₦450K potential/mo',priority:'medium'},
  {type:'timing',icon:'⏰',title:'Bid within 2hrs on Monday mornings',desc:'70% of new shipments post Sunday night–Monday. Early bids have 40% higher acceptance.',impact:'+15% win rate',priority:'medium'},
  {type:'fleet',icon:'❄️',title:'Add cold-chain capability',desc:'Cold-chain shipments pay 35-50% premium. Only 6% of transporters in your region offer it.',impact:'+₦200K potential/mo',priority:'low'},
];

export default function BidStrategyPage() {
  const [tab, setTab] = useState('market');
  const [data, setData] = useState({ overall:{ bids:38,won:21,winRate:55.3,avgBid:82000,avgWin:74000 } });

  useEffect(() => {
    api('/api/bid-strategy/win-stats').then(r=>{ if(r.data) setData(r.data); });
  }, []);

  const totalBids = WIN_MONTHLY.reduce((s,m)=>s+m.bids,0);
  const totalWon  = WIN_MONTHLY.reduce((s,m)=>s+m.won,0);
  const winRate6m = ((totalWon/totalBids)*100).toFixed(1);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div>
        <h1 className="text-2xl font-black">🎯 Bid Strategy & Market Intel</h1>
        <p className="text-sm text-[rgb(var(--c-muted))]">Route market rates · Win rate analysis · AI-powered bidding recommendations</p>
      </div>

      <div className="bg-gradient-to-r from-amber-500 to-orange-500 rounded-3xl p-6 text-white">
        <p className="text-sm font-semibold opacity-80 mb-1">6-Month Bid Performance</p>
        <p className="text-5xl font-black mb-2">{winRate6m}% Win Rate</p>
        <div className="flex gap-6 flex-wrap text-sm">
          {[['Total Bids',totalBids],['Won',totalWon],['Lost',totalBids-totalWon],['Avg Bid',`₦${(data.overall?.avgBidAmount||82000).toLocaleString()}`],['Avg Win',`₦${(data.overall?.avgWinAmount||74000).toLocaleString()}`]].map(([k,v])=>(
            <div key={k}><p className="opacity-70 text-xs">{k}</p><p className="font-bold">{v}</p></div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Win Rate" value={`${winRate6m}%`} icon="🎯" color="amber" trendValue="+5pp" trend="up"/>
        <KPICard title="Bids This Month" value={WIN_MONTHLY[WIN_MONTHLY.length-1].bids} icon="📋" color="blue"/>
        <KPICard title="Won This Month" value={WIN_MONTHLY[WIN_MONTHLY.length-1].won} icon="✅" color="green"/>
        <KPICard title="Potential Revenue" value="₦450K" icon="💰" color="teal" subtitle="From new routes"/>
      </div>

      <div className="flex gap-1.5">
        {[['market','🗺️ Market Rates'],['winrate','📊 Win Rate'],['tips','💡 Recommendations']].map(([v,l])=>(
          <button key={v} onClick={()=>setTab(v)} className={`px-3 py-1.5 text-xs font-bold rounded-xl transition ${tab===v?'bg-amber-600 text-white':'border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>{l}</button>
        ))}
      </div>

      {tab==='market' && (
        <div className="space-y-3">
          {MARKET_RATES.map(r=>(
            <div key={`${r.from}-${r.to}`} className="bg-[rgb(var(--c-surface))] rounded-2xl border-2 border-[rgb(var(--c-border))] p-4 hover:border-amber-300 hover:shadow-sm transition">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-extrabold text-lg">{r.from} → {r.to}</p>
                    <Badge color="blue" size="xs">📍 {r.km} km</Badge>
                    <Badge color="teal" size="xs">{r.jobs} jobs/mo</Badge>
                  </div>
                  <p className="text-xs text-[rgb(var(--c-muted))]">Range: ₦{r.min.toLocaleString()} – ₦{r.max.toLocaleString()}</p>
                </div>
                <div className="flex gap-4">
                  <div className="text-center"><p className="text-[9px] text-[rgb(var(--c-muted))] uppercase">Market Avg</p><p className="font-extrabold text-green-600">₦{r.avg.toLocaleString()}</p></div>
                  {r.myAvg&&<div className="text-center"><p className="text-[9px] text-[rgb(var(--c-muted))] uppercase">Your Avg</p><p className={`font-extrabold ${r.myAvg>r.avg?'text-red-500':'text-blue-600'}`}>₦{r.myAvg.toLocaleString()}</p></div>}
                  {r.winRate&&<div className="text-center"><p className="text-[9px] text-[rgb(var(--c-muted))] uppercase">Win Rate</p><p className={`font-extrabold ${r.winRate>60?'text-green-600':r.winRate>40?'text-amber-600':'text-red-500'}`}>{r.winRate}%</p></div>}
                  {!r.myAvg&&<Badge color="purple" size="xs">🆕 Unexplored</Badge>}
                </div>
              </div>
              {r.myAvg&&r.myAvg>r.avg&&(
                <div className="mt-2 text-xs text-amber-700 bg-amber-50 dark:bg-amber-900/10 rounded-lg px-3 py-1.5 font-medium">
                  💡 Your bids are ₦{(r.myAvg-r.avg).toLocaleString()} above market avg — consider lowering to improve win rate
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {tab==='winrate' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="📈 Monthly Bids vs Won">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={WIN_MONTHLY}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)"/>
                <XAxis dataKey="m" tick={{fontSize:10}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fontSize:10}} axisLine={false} tickLine={false} allowDecimals={false}/>
                <Tooltip contentStyle={{borderRadius:'12px',fontSize:'11px'}}/>
                <Bar dataKey="bids" fill="#d1d5db" radius={[6,6,0,0]} name="Total Bids"/>
                <Bar dataKey="won" fill="#f59e0b" radius={[6,6,0,0]} name="Won"/>
              </BarChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="🎯 Win Rate by Route">
            {MARKET_RATES.filter(r=>r.winRate).map(r=>(
              <div key={`${r.from}-${r.to}`} className="mb-3">
                <div className="flex justify-between text-xs mb-1"><span className="font-semibold">{r.from}→{r.to}</span><span className={`font-extrabold ${r.winRate>60?'text-green-600':r.winRate>40?'text-amber-600':'text-red-500'}`}>{r.winRate}%</span></div>
                <div className="w-full bg-[rgb(var(--c-bg))] rounded-full h-2"><div className={`h-2 rounded-full ${r.winRate>60?'bg-green-500':r.winRate>40?'bg-amber-500':'bg-red-500'}`} style={{width:`${r.winRate}%`}}/></div>
              </div>
            ))}
          </DataCard>
        </div>
      )}

      {tab==='tips' && (
        <div className="space-y-4">
          {RECS.map((rec,i)=>(
            <div key={i} className={`bg-[rgb(var(--c-surface))] rounded-2xl border-2 p-5 ${rec.priority==='high'?'border-red-200 dark:border-red-900/40':rec.priority==='medium'?'border-amber-200 dark:border-amber-900/40':'border-[rgb(var(--c-border))]'}`}>
              <div className="flex items-start gap-4">
                <div className="text-3xl shrink-0">{rec.icon}</div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1"><p className="font-extrabold">{rec.title}</p><Badge color={rec.priority==='high'?'red':rec.priority==='medium'?'amber':'blue'} size="xs">{rec.priority} priority</Badge></div>
                  <p className="text-sm text-[rgb(var(--c-muted))] mb-2">{rec.desc}</p>
                  <div className="inline-flex items-center gap-1 bg-green-50 dark:bg-green-900/20 text-green-700 font-bold text-xs px-3 py-1 rounded-xl">💰 Estimated impact: {rec.impact}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
