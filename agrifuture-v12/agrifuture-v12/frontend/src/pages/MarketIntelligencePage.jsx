import { useState } from 'react';
import { Plus, TrendingUp, TrendingDown, RefreshCw, Bell, Eye, Edit, Trash2, ShoppingCart, BarChart2, Globe, AlertTriangle, Download, Zap } from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, ComposedChart, ReferenceLine, Legend, PieChart, Pie, Cell } from 'recharts';
import { PageHeader, StatCard, Modal, FormField, Input, Select, Textarea, Button, Badge, ConfirmDialog, Tabs, ProgressBar, DataCard, AlertBanner, EmptyState } from '../components/ui/index.jsx';
import { useToast } from '../context/ToastContext';

const COMMODITIES = ['Rice','Maize','Tomato','Chilli','Cassava','Cabbage','Yam','Groundnut','Soybean','Cowpea','Palm Oil','Cocoa','Coffee'];
const UNITS = ['kg','tonne','bag (50kg)','crate','bunch'];
const COLORS = ['#22c55e','#3b82f6','#f59e0b','#ef4444','#8b5cf6','#06b6d4'];

const mockMarkets = [
  { _id:'m1', commodity:'Rice', variety:'IR64 Parboiled', unit:'kg', currentPrice:0.48, previousPrice:0.44, priceChange:0.04, priceChangePct:9.1, regionalSupply:'balanced', tradingRecommendation:'sell_now', recommendationReason:'Peak season pricing — hold not recommended past Nov', markets:[{name:'Mile 12 Market',location:'Lagos',distance:22,currentPrice:0.48,trend:'up',demandLevel:'high'},{name:'Sabo Market',location:'Ibadan',distance:95,currentPrice:0.45,trend:'up',demandLevel:'medium'}], priceHistory:[{date:'Oct-1',price:0.44},{date:'Oct-3',price:0.45},{date:'Oct-5',price:0.46},{date:'Oct-7',price:0.47},{date:'Oct-9',price:0.48}], demandForecast:{nextWeek:'Up 3–5%',nextMonth:'Stable',confidence:78} },
  { _id:'m2', commodity:'Tomato', variety:'Roma F1', unit:'crate', currentPrice:4200, previousPrice:4800, priceChange:-600, priceChangePct:-12.5, regionalSupply:'surplus', tradingRecommendation:'hold', recommendationReason:'Post-rain surplus from northern states — wait 2 weeks', markets:[{name:'Mile 12 Market',location:'Lagos',distance:22,currentPrice:4200,trend:'down',demandLevel:'low'},{name:'Wuse Market',location:'Abuja',distance:340,currentPrice:4600,trend:'stable',demandLevel:'medium'}], priceHistory:[{date:'Oct-1',price:4800},{date:'Oct-3',price:4600},{date:'Oct-5',price:4400},{date:'Oct-7',price:4300},{date:'Oct-9',price:4200}], demandForecast:{nextWeek:'Down 5–8%',nextMonth:'Recovery',confidence:65} },
  { _id:'m3', commodity:'Maize', variety:'Hybrid Yellow', unit:'kg', currentPrice:0.32, previousPrice:0.30, priceChange:0.02, priceChangePct:6.7, regionalSupply:'deficit', tradingRecommendation:'sell_now', recommendationReason:'Deficit supply driving prices — optimal selling window now', markets:[{name:'Bodija Market',location:'Ibadan',distance:95,currentPrice:0.32,trend:'up',demandLevel:'high'},{name:'Kantin Kwari',location:'Kano',distance:520,currentPrice:0.34,trend:'up',demandLevel:'high'}], priceHistory:[{date:'Oct-1',price:0.30},{date:'Oct-3',price:0.31},{date:'Oct-5',price:0.31},{date:'Oct-7',price:0.32},{date:'Oct-9',price:0.32}], demandForecast:{nextWeek:'Stable-Up',nextMonth:'Up 8–12%',confidence:82} },
  { _id:'m4', commodity:'Chilli', variety:'Cayenne', unit:'kg', currentPrice:1.80, previousPrice:1.65, priceChange:0.15, priceChangePct:9.1, regionalSupply:'balanced', tradingRecommendation:'forward_contract', recommendationReason:'Lock in current price — Dec traditionally lower', markets:[{name:'Mile 12 Market',location:'Lagos',distance:22,currentPrice:1.80,trend:'up',demandLevel:'high'}], priceHistory:[{date:'Oct-1',price:1.65},{date:'Oct-3',price:1.70},{date:'Oct-5',price:1.72},{date:'Oct-7',price:1.75},{date:'Oct-9',price:1.80}], demandForecast:{nextWeek:'Up 2–4%',nextMonth:'Decline',confidence:71} },
];

const RECOMMENDATION_CONFIG = { sell_now:{ color:'green', icon:'💰', label:'Sell Now' }, hold:{ color:'amber', icon:'⏳', label:'Hold' }, forward_contract:{ color:'blue', icon:'📋', label:'Forward Contract' }, watch:{ color:'gray', icon:'👁', label:'Watch' }, buy_input:{ color:'purple', icon:'🛒', label:'Buy Input' } };

const CT = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-3 shadow-xl text-xs"><p className="font-bold mb-1">{label}</p>{payload.map(p => <p key={p.name} style={{ color: p.stroke || p.color }}>{p.name}: <strong>{p.value}</strong></p>)}</div>;
};

export default function MarketIntelligencePage() {
  const [markets, setMarkets] = useState(mockMarkets);
  const [tab, setTab] = useState('dashboard');
  const [selected, setSelected] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [alertOpen, setAlertOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [alertCommodity, setAlertCommodity] = useState(null);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const openDetail = (m) => { setSelected(m); setDetailOpen(true); };

  const handleDelete = async () => {
    setMarkets(p => p.filter(m => m._id !== selected._id));
    setDeleteOpen(false);
    toast.success('Commodity removed');
  };

  const totalPortfolioValue = markets.reduce((s, m) => s + m.currentPrice * 1000, 0);

  const combinedChartData = [
    { date: 'Oct-1', rice: 0.44, maize: 0.30, chilli: 1.65 },
    { date: 'Oct-3', rice: 0.45, maize: 0.31, chilli: 1.70 },
    { date: 'Oct-5', rice: 0.46, maize: 0.31, chilli: 1.72 },
    { date: 'Oct-7', rice: 0.47, maize: 0.32, chilli: 1.75 },
    { date: 'Oct-9', rice: 0.48, maize: 0.32, chilli: 1.80 },
  ];

  const supplyDemandData = [
    { commodity: 'Rice', supply: 72, demand: 85 },
    { commodity: 'Maize', supply: 48, demand: 82 },
    { commodity: 'Tomato', supply: 94, demand: 61 },
    { commodity: 'Chilli', supply: 68, demand: 79 },
    { commodity: 'Cassava', supply: 81, demand: 74 },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Market Intelligence"
        subtitle="v12.0 · Horizon — Real-time commodity prices, demand signals & trading recommendations"
        badge={{ label: 'v9', color: 'purple' }}
        actions={
          <div className="flex gap-2">
            <Button variant="secondary" icon={<RefreshCw className="w-4 h-4"/>} onClick={() => toast.success('Prices refreshed from market feeds')}>Refresh Prices</Button>
            <Button icon={<Plus className="w-4 h-4"/>} onClick={() => setCreateOpen(true)}>Track Commodity</Button>
          </div>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          ['Tracked Commodities', markets.length, 'blue'],
          ['Sell Now Signals', markets.filter(m => m.tradingRecommendation === 'sell_now').length, 'green'],
          ['Price Alerts', '2 active', 'amber'],
          ['Market Coverage', '8 markets', 'purple'],
        ].map(([l, v, c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
      </div>

      <Tabs
        tabs={[
          { value: 'dashboard', label: 'Price Dashboard' },
          { value: 'watchlist', label: '👁 Watchlist', count: markets.length },
          { value: 'trends', label: '📈 Price Trends' },
          { value: 'supply', label: '⚖️ Supply & Demand' },
          { value: 'alerts', label: '🔔 Alerts & Signals' },
          { value: 'compare', label: '🏪 Market Compare' },
          { value: 'forecast', label: '🔮 Price Forecast' },
        ]}
        active={tab} onChange={setTab} variant="underline"
      />

      {/* PRICE DASHBOARD */}
      {tab === 'dashboard' && (
        <div className="space-y-5">
          {/* Sell-Now Alert */}
          {markets.some(m => m.tradingRecommendation === 'sell_now') && (
            <AlertBanner type="success" title="🚀 Selling Opportunity Detected" message={`${markets.filter(m => m.tradingRecommendation === 'sell_now').map(m => m.commodity).join(' & ')} are at favorable prices — consider selling now for maximum revenue.`} dismissible/>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {markets.map(m => {
              const cfg = RECOMMENDATION_CONFIG[m.tradingRecommendation] || RECOMMENDATION_CONFIG.watch;
              return (
                <div key={m._id} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-5 hover:shadow-lg transition cursor-pointer" onClick={() => openDetail(m)}>
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-extrabold text-base text-[rgb(var(--c-text))]">{m.commodity}</p>
                      <p className="text-[10px] text-[rgb(var(--c-muted))]">{m.variety} · per {m.unit}</p>
                    </div>
                    <Badge color={cfg.color} size="xs">{cfg.icon} {cfg.label}</Badge>
                  </div>
                  <div className="mb-3">
                    <p className="text-3xl font-black text-[rgb(var(--c-text))]">
                      {m.currentPrice >= 1000 ? `₦${m.currentPrice.toLocaleString()}` : `$${m.currentPrice.toFixed(2)}`}
                    </p>
                    <div className="flex items-center gap-1 mt-0.5">
                      {m.priceChangePct >= 0 ? <TrendingUp className="w-3 h-3 text-green-500"/> : <TrendingDown className="w-3 h-3 text-red-500"/>}
                      <span className={`text-xs font-bold ${m.priceChangePct >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                        {m.priceChangePct >= 0 ? '+' : ''}{m.priceChangePct?.toFixed(1)}%
                      </span>
                      <span className="text-xs text-[rgb(var(--c-muted))]">vs last</span>
                    </div>
                  </div>
                  {/* Mini sparkline */}
                  <ResponsiveContainer width="100%" height={40}>
                    <AreaChart data={m.priceHistory}>
                      <defs><linearGradient id={`sg-${m._id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={m.priceChangePct >= 0 ? '#22c55e' : '#ef4444'} stopOpacity={0.3}/><stop offset="95%" stopColor={m.priceChangePct >= 0 ? '#22c55e' : '#ef4444'} stopOpacity={0}/></linearGradient></defs>
                      <Area type="monotone" dataKey="price" stroke={m.priceChangePct >= 0 ? '#22c55e' : '#ef4444'} fill={`url(#sg-${m._id})`} strokeWidth={1.5} dot={false}/>
                    </AreaChart>
                  </ResponsiveContainer>
                  <div className="flex items-center justify-between mt-2 text-[9px] text-[rgb(var(--c-muted))]">
                    <span>📍 {m.markets?.[0]?.name}</span>
                    <span className={m.regionalSupply === 'surplus' ? 'text-amber-600' : m.regionalSupply === 'deficit' ? 'text-red-600' : 'text-green-600'}>{m.regionalSupply} supply</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* WATCHLIST */}
      {tab === 'watchlist' && (
        <div className="space-y-4">
          <DataCard title="Commodity Watchlist">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead><tr className="bg-[rgb(var(--c-bg))] border-b border-[rgb(var(--c-border))]">
                  {['Commodity','Variety','Current Price','Change','Supply','Recommendation','Markets','Action'].map(h => <th key={h} className="px-3 py-2 text-left font-extrabold text-[10px] text-[rgb(var(--c-muted))] uppercase">{h}</th>)}
                </tr></thead>
                <tbody>
                  {markets.map((m, i) => {
                    const cfg = RECOMMENDATION_CONFIG[m.tradingRecommendation] || RECOMMENDATION_CONFIG.watch;
                    return (
                      <tr key={m._id} className={`border-b border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))] transition ${i % 2 === 0 ? '' : 'bg-[rgb(var(--c-bg))]/30'}`}>
                        <td className="px-3 py-3 font-extrabold text-[rgb(var(--c-text))]">{m.commodity}</td>
                        <td className="px-3 py-3 text-[rgb(var(--c-muted))]">{m.variety}</td>
                        <td className="px-3 py-3 font-extrabold text-[rgb(var(--c-text))]">{m.currentPrice >= 1000 ? `₦${m.currentPrice.toLocaleString()}` : `$${m.currentPrice.toFixed(2)}`}/{m.unit}</td>
                        <td className="px-3 py-3">
                          <span className={`flex items-center gap-1 font-bold ${m.priceChangePct >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {m.priceChangePct >= 0 ? '↑' : '↓'} {Math.abs(m.priceChangePct).toFixed(1)}%
                          </span>
                        </td>
                        <td className="px-3 py-3"><Badge color={m.regionalSupply === 'surplus' ? 'amber' : m.regionalSupply === 'deficit' ? 'red' : 'green'} size="xs">{m.regionalSupply}</Badge></td>
                        <td className="px-3 py-3"><Badge color={cfg.color} size="xs">{cfg.icon} {cfg.label}</Badge></td>
                        <td className="px-3 py-3 text-[rgb(var(--c-muted))]">{m.markets?.length || 0}</td>
                        <td className="px-3 py-3">
                          <div className="flex gap-1">
                            <button onClick={() => openDetail(m)} className="p-1 rounded hover:bg-blue-50 text-[rgb(var(--c-muted))] hover:text-blue-500 transition"><Eye className="w-3.5 h-3.5"/></button>
                            <button onClick={() => { setAlertCommodity(m); setAlertOpen(true); }} className="p-1 rounded hover:bg-amber-50 text-[rgb(var(--c-muted))] hover:text-amber-500 transition"><Bell className="w-3.5 h-3.5"/></button>
                            <button onClick={() => { setSelected(m); setDeleteOpen(true); }} className="p-1 rounded hover:bg-red-50 text-[rgb(var(--c-muted))] hover:text-red-500 transition"><Trash2 className="w-3.5 h-3.5"/></button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </DataCard>
        </div>
      )}

      {/* PRICE TRENDS */}
      {tab === 'trends' && (
        <div className="space-y-5">
          <DataCard title="Multi-Commodity Price Trend — Last 10 Days">
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={combinedChartData}>
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false}/>
                <YAxis tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false}/>
                <Tooltip content={CT}/>
                <Legend iconSize={8} wrapperStyle={{ fontSize: 10 }}/>
                <Line type="monotone" dataKey="rice" name="Rice ($/kg)" stroke="#22c55e" strokeWidth={2} dot={{ r: 3 }}/>
                <Line type="monotone" dataKey="maize" name="Maize ($/kg)" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }}/>
                <Line type="monotone" dataKey="chilli" name="Chilli ($/kg)" stroke="#ef4444" strokeWidth={2} dot={{ r: 3 }}/>
              </LineChart>
            </ResponsiveContainer>
          </DataCard>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {markets.slice(0, 2).map(m => (
              <DataCard key={m._id} title={`${m.commodity} — 10-Day Price History`}>
                <ResponsiveContainer width="100%" height={160}>
                  <AreaChart data={m.priceHistory}>
                    <defs><linearGradient id={`ag-${m._id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/><stop offset="95%" stopColor="#22c55e" stopOpacity={0}/></linearGradient></defs>
                    <XAxis dataKey="date" tick={{ fontSize: 9, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false}/>
                    <YAxis tick={{ fontSize: 9, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false}/>
                    <Tooltip content={CT}/>
                    <Area type="monotone" dataKey="price" stroke="#22c55e" fill="url(#ag-${m._id})" strokeWidth={2} dot={{ r: 3 }}/>
                  </AreaChart>
                </ResponsiveContainer>
              </DataCard>
            ))}
          </div>
        </div>
      )}

      {/* SUPPLY & DEMAND */}
      {tab === 'supply' && (
        <div className="space-y-5">
          <DataCard title="⚖️ Supply vs Demand Index — Regional Market">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={supplyDemandData} barGap={4}>
                <XAxis dataKey="commodity" tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false}/>
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false}/>
                <Tooltip content={CT}/>
                <Legend iconSize={8} wrapperStyle={{ fontSize: 10 }}/>
                <ReferenceLine y={75} stroke="#22c55e" strokeDasharray="4 4" label={{ value: 'High demand', fontSize: 9, fill: '#22c55e' }}/>
                <Bar dataKey="supply" name="Supply Index" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={16}/>
                <Bar dataKey="demand" name="Demand Index" fill="#22c55e" radius={[4, 4, 0, 0]} barSize={16}/>
              </BarChart>
            </ResponsiveContainer>
          </DataCard>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="Supply Disruption Monitor">
              <div className="space-y-3">
                {[
                  { region: 'Northern Nigeria', commodity: 'Maize', issue: 'Drought-reduced harvest in Kano/Kaduna', impact: 'High', priceEffect: '+12–18%' },
                  { region: 'Southeast Nigeria', commodity: 'Tomato', issue: 'Post-rain oversupply from Jos Plateau', impact: 'Medium', priceEffect: '-8–15%' },
                  { region: 'Niger Delta', commodity: 'Palm Oil', issue: 'Processing capacity constraints', impact: 'Low', priceEffect: '+3–5%' },
                ].map(d => (
                  <div key={d.commodity} className={`p-3.5 rounded-xl border ${d.impact === 'High' ? 'border-red-200 bg-red-50 dark:bg-red-900/10' : d.impact === 'Medium' ? 'border-amber-200 bg-amber-50 dark:bg-amber-900/10' : 'border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))]'}`}>
                    <div className="flex items-start justify-between mb-1">
                      <p className="font-extrabold text-xs text-[rgb(var(--c-text))]">{d.commodity} — {d.region}</p>
                      <Badge color={d.impact === 'High' ? 'red' : d.impact === 'Medium' ? 'amber' : 'gray'} size="xs">{d.impact} impact</Badge>
                    </div>
                    <p className="text-xs text-[rgb(var(--c-muted))] mb-1">{d.issue}</p>
                    <p className="text-xs font-bold text-green-600">Price effect: {d.priceEffect}</p>
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="Demand Intelligence">
              <div className="space-y-4">
                {markets.map(m => (
                  <div key={m._id} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-[rgb(var(--c-text))]">{m.commodity}</span>
                      <span className="text-[rgb(var(--c-muted))]">{m.demandForecast?.nextWeek}</span>
                    </div>
                    <ProgressBar
                      value={m.tradingRecommendation === 'sell_now' ? 85 : m.tradingRecommendation === 'hold' ? 40 : 65}
                      max={100}
                      color={m.tradingRecommendation === 'sell_now' ? 'green' : 'blue'}
                      height="h-2"
                    />
                  </div>
                ))}
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* ALERTS & SIGNALS */}
      {tab === 'alerts' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="🔔 Active Price Alerts">
              <div className="space-y-3">
                {[
                  { commodity: 'Rice', type: 'above', threshold: '$0.50/kg', triggered: false, note: 'Alert when price exceeds $0.50 for optimal sell' },
                  { commodity: 'Tomato', type: 'below', threshold: '₦3,500/crate', triggered: true, note: 'Price dropped below threshold — consider holding' },
                  { commodity: 'Maize', type: 'change', threshold: '±10%/week', triggered: false, note: 'Alert on significant weekly price swings' },
                ].map(a => (
                  <div key={a.commodity} className={`p-4 rounded-2xl border ${a.triggered ? 'border-amber-300 bg-amber-50 dark:bg-amber-900/10' : 'border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))]'}`}>
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-extrabold text-sm text-[rgb(var(--c-text))]">{a.commodity}</p>
                          {a.triggered && <Badge color="amber" dot pulse size="xs">Triggered</Badge>}
                        </div>
                        <p className="text-xs text-[rgb(var(--c-muted))]">When price goes {a.type} {a.threshold}</p>
                      </div>
                      <button onClick={() => toast.success('Alert removed')} className="text-[10px] text-red-500 hover:underline">Remove</button>
                    </div>
                    <p className="text-xs text-[rgb(var(--c-muted))]">{a.note}</p>
                  </div>
                ))}
                <Button size="sm" icon={<Bell className="w-4 h-4"/>} onClick={() => setAlertOpen(true)}>Add Price Alert</Button>
              </div>
            </DataCard>
            <DataCard title="⚡ AI Trading Signals">
              <div className="space-y-3">
                {markets.map(m => {
                  const cfg = RECOMMENDATION_CONFIG[m.tradingRecommendation] || RECOMMENDATION_CONFIG.watch;
                  return (
                    <div key={m._id} className={`p-4 rounded-2xl border ${cfg.color === 'green' ? 'border-green-200 bg-green-50 dark:bg-green-900/10' : cfg.color === 'amber' ? 'border-amber-200 bg-amber-50 dark:bg-amber-900/10' : 'border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))]'}`}>
                      <div className="flex items-start justify-between mb-1.5">
                        <p className="font-extrabold text-sm text-[rgb(var(--c-text))]">{m.commodity}</p>
                        <Badge color={cfg.color} size="sm">{cfg.icon} {cfg.label}</Badge>
                      </div>
                      <p className="text-xs text-[rgb(var(--c-muted))]">{m.recommendationReason}</p>
                      <div className="flex items-center gap-3 mt-2 text-[10px] text-[rgb(var(--c-muted))]">
                        <span>Next Week: <strong>{m.demandForecast?.nextWeek}</strong></span>
                        <span>Confidence: <strong>{m.demandForecast?.confidence}%</strong></span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* MARKET COMPARE */}
      {tab === 'compare' && (
        <div className="space-y-5">
          {markets.filter(m => m.markets?.length > 1).map(m => (
            <DataCard key={m._id} title={`${m.commodity} — Market Price Comparison`}>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-4">
                {m.markets.map((mkt, i) => (
                  <div key={i} className="p-4 bg-[rgb(var(--c-bg))] rounded-2xl border border-[rgb(var(--c-border))]">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <p className="font-extrabold text-sm text-[rgb(var(--c-text))]">{mkt.name}</p>
                        <p className="text-[10px] text-[rgb(var(--c-muted))]">📍 {mkt.location} · {mkt.distance} km away</p>
                      </div>
                      <Badge color={mkt.trend === 'up' ? 'green' : mkt.trend === 'down' ? 'red' : 'gray'} size="xs">{mkt.trend === 'up' ? '↑' : mkt.trend === 'down' ? '↓' : '→'} {mkt.trend}</Badge>
                    </div>
                    <p className="text-2xl font-extrabold text-[rgb(var(--c-text))]">
                      {mkt.currentPrice >= 1000 ? `₦${mkt.currentPrice.toLocaleString()}` : `$${mkt.currentPrice.toFixed(2)}`}
                    </p>
                    <p className="text-[10px] text-[rgb(var(--c-muted))]">per {m.unit}</p>
                    <Badge color={mkt.demandLevel === 'high' ? 'green' : mkt.demandLevel === 'medium' ? 'blue' : 'gray'} size="xs" className="mt-2">{mkt.demandLevel} demand</Badge>
                    {mkt.contactName && <p className="text-[9px] text-[rgb(var(--c-muted))] mt-1.5">📞 {mkt.contactName}</p>}
                  </div>
                ))}
              </div>
            </DataCard>
          ))}
        </div>
      )}

      {/* PRICE FORECAST */}
      {tab === 'forecast' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="AI Price Forecasting" message="Price forecasts are generated using historical data, supply signals, seasonal patterns, and regional market intelligence. Accuracy: 74–88% (30-day window)." dismissible/>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {markets.map(m => (
              <DataCard key={m._id} title={`${m.commodity} — 30-Day Forecast`}>
                <div className="flex items-center gap-3 mb-3">
                  <div className="flex-1 p-3 bg-[rgb(var(--c-bg))] rounded-xl text-center">
                    <p className="text-[9px] text-[rgb(var(--c-muted))] uppercase mb-0.5">Next Week</p>
                    <p className="font-extrabold text-sm text-[rgb(var(--c-text))]">{m.demandForecast?.nextWeek}</p>
                  </div>
                  <div className="flex-1 p-3 bg-[rgb(var(--c-bg))] rounded-xl text-center">
                    <p className="text-[9px] text-[rgb(var(--c-muted))] uppercase mb-0.5">Next Month</p>
                    <p className="font-extrabold text-sm text-[rgb(var(--c-text))]">{m.demandForecast?.nextMonth}</p>
                  </div>
                  <div className="flex-1 p-3 bg-[rgb(var(--c-bg))] rounded-xl text-center">
                    <p className="text-[9px] text-[rgb(var(--c-muted))] uppercase mb-0.5">Confidence</p>
                    <p className="font-extrabold text-sm text-green-600">{m.demandForecast?.confidence}%</p>
                  </div>
                </div>
                <ResponsiveContainer width="100%" height={120}>
                  <AreaChart data={[
                    ...m.priceHistory,
                    { date: 'Oct-11', price: m.currentPrice * 1.01, forecast: true },
                    { date: 'Oct-14', price: m.currentPrice * (m.tradingRecommendation === 'sell_now' ? 1.03 : 0.97), forecast: true },
                    { date: 'Oct-21', price: m.currentPrice * (m.tradingRecommendation === 'sell_now' ? 1.05 : 0.94), forecast: true },
                    { date: 'Nov-09', price: m.currentPrice * (m.tradingRecommendation === 'sell_now' ? 0.98 : 1.08), forecast: true },
                  ]}>
                    <defs>
                      <linearGradient id={`fg-${m._id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/><stop offset="95%" stopColor="#22c55e" stopOpacity={0}/></linearGradient>
                    </defs>
                    <XAxis dataKey="date" tick={{ fontSize: 8, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false}/>
                    <YAxis tick={{ fontSize: 8, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false}/>
                    <Tooltip content={CT}/>
                    <Area type="monotone" dataKey="price" stroke="#22c55e" fill="url(#fg-${m._id})" strokeWidth={1.5} dot={false} strokeDasharray={(d) => d?.forecast ? '4 2' : '0'}/>
                  </AreaChart>
                </ResponsiveContainer>
                <p className="text-[9px] text-[rgb(var(--c-muted))] mt-1 text-right">Dashed = projected</p>
              </DataCard>
            ))}
          </div>
        </div>
      )}

      {/* Detail Modal */}
      <Modal isOpen={detailOpen} onClose={() => setDetailOpen(false)} title={selected?.commodity} subtitle={`${selected?.variety} · Market Intelligence`} size="xl">
        {selected && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge color={RECOMMENDATION_CONFIG[selected.tradingRecommendation]?.color || 'gray'} size="sm">{RECOMMENDATION_CONFIG[selected.tradingRecommendation]?.icon} {RECOMMENDATION_CONFIG[selected.tradingRecommendation]?.label}</Badge>
              <Badge color={selected.regionalSupply === 'surplus' ? 'amber' : selected.regionalSupply === 'deficit' ? 'red' : 'green'} size="sm">{selected.regionalSupply} supply</Badge>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[['Current Price', selected.currentPrice >= 1000 ? `₦${selected.currentPrice.toLocaleString()}` : `$${selected.currentPrice.toFixed(2)}`, 'green'], ['Change', `${selected.priceChangePct >= 0 ? '+' : ''}${selected.priceChangePct?.toFixed(1)}%`, selected.priceChangePct >= 0 ? 'green' : 'red'], ['Confidence', `${selected.demandForecast?.confidence}%`, 'blue'], ['Markets', selected.markets?.length, 'purple']].map(([l, v, c]) => (
                <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-3 text-center"><p className="text-[10px] text-[rgb(var(--c-muted))]">{l}</p><p className={`text-xl font-extrabold text-${c}-600`}>{v}</p></div>
              ))}
            </div>
            <div className="p-3 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 rounded-xl">
              <p className="text-xs font-extrabold text-amber-700 mb-1">💡 AI Recommendation</p>
              <p className="text-xs text-amber-800">{selected.recommendationReason}</p>
            </div>
            <div>
              <p className="text-xs font-bold text-[rgb(var(--c-muted))] uppercase mb-2">Available Markets</p>
              <div className="space-y-2">
                {selected.markets?.map((mkt, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 bg-[rgb(var(--c-bg))] rounded-xl">
                    <div className="flex-1"><p className="text-xs font-bold">{mkt.name}</p><p className="text-[10px] text-[rgb(var(--c-muted))]">📍 {mkt.location} · {mkt.distance} km</p></div>
                    <p className="font-extrabold text-sm text-green-600">{mkt.currentPrice >= 1000 ? `₦${mkt.currentPrice.toLocaleString()}` : `$${mkt.currentPrice.toFixed(2)}`}</p>
                    <Badge color={mkt.demandLevel === 'high' ? 'green' : 'blue'} size="xs">{mkt.demandLevel}</Badge>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Alert Modal */}
      <Modal isOpen={alertOpen} onClose={() => setAlertOpen(false)} title="Set Price Alert" size="md">
        <div className="space-y-4">
          <FormField label="Commodity"><Select defaultValue={alertCommodity?.commodity || ''}>{COMMODITIES.map(c => <option key={c}>{c}</option>)}</Select></FormField>
          <FormField label="Alert When Price">
            <Select><option>Goes above threshold</option><option>Goes below threshold</option><option>Changes by ±%</option></Select>
          </FormField>
          <FormField label="Threshold Value"><Input placeholder="e.g. 0.50 or 5000" type="number"/></FormField>
          <FormField label="Notify Via">
            <Select><option>In-App notification</option><option>Email</option><option>SMS (Twilio)</option></Select>
          </FormField>
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setAlertOpen(false)}>Cancel</Button>
            <Button onClick={() => { setAlertOpen(false); toast.success('Price alert set!'); }} icon={<Bell className="w-4 h-4"/>}>Set Alert</Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog isOpen={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={handleDelete} title="Remove Commodity" message={`Remove ${selected?.commodity} from market tracking?`} confirmLabel="Remove" variant="danger"/>
      {tab === 'trading_signals' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🤖 AI Trading Signals — PriceOracle v2" message="AI-generated buy/hold/sell signals based on supply-demand analysis, weather forecasts, government policy, and historical price patterns. Not financial advice." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Active SELL Signals','2','red'],['Active BUY Signals','3','green'],['Signal Accuracy (90d)','74%','teal'],['Avg Signal Lead Time','8.4 days','blue']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="space-y-3">
            {[
              { crop:'Rice (50kg)', signal:'SELL', confidence:87, currentPrice:24500, targetPrice:22800, timeframe:'7–14 days', reasoning:'Government rice import permit issued for 50,000MT. Supply increase expected. Current price near 6-month high. Lock in current rates with forward contracts now.', action:'Forward contract with Olam @ ₦24,200/bag' },
              { crop:'Tomato (crate)', signal:'HOLD', confidence:72, currentPrice:8400, targetPrice:9200, timeframe:'3–4 weeks', reasoning:'Dry season approaching. Production will decline. Price expected to rise 10–15% by Nov. Current price still below seasonal peak.', action:'Hold stock or negotiate Nov delivery contracts' },
              { crop:'Maize (50kg)', signal:'BUY INPUT', confidence:81, currentPrice:18200, targetPrice:null, timeframe:'Plant now', reasoning:'Maize prices expected +18% by March based on El Niño production shortfall. Plant now — Dec harvest aligns with price peak. High ROI opportunity.', action:'Source certified seed — plant Field A this week' },
              { crop:'Palm Oil (25L)', signal:'SELL', confidence:68, currentPrice:32000, targetPrice:29000, timeframe:'14–21 days', reasoning:'Global palm oil prices declining. CPO futures -8% on Bursa Malaysia. Import parity pricing suggests local decline of ₦2,800–4,000/can within 3 weeks.', action:'Sell current stock at ₦32,000 before decline' },
              { crop:'Cassava (tonne)', signal:'BUY', confidence:79, currentPrice:85000, targetPrice:102000, timeframe:'2–3 months', reasoning:'Flour mills switching from wheat (expensive imports) to cassava. Demand surge expected. USAID-backed cassava industrialization project processing 40,000MT begins Nov.', action:'Increase cassava planting — strong offtake contracts available' },
            ].map(s => (
              <div key={s.crop} className={`p-4 rounded-2xl border ${s.signal === 'SELL' ? 'border-red-200 bg-red-50/10' : s.signal === 'BUY INPUT' || s.signal === 'BUY' ? 'border-green-200 bg-green-50/10' : 'border-amber-200 bg-amber-50/10'}`}>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-extrabold text-sm">{s.crop}</p>
                      <Badge color={s.signal.startsWith('SELL') ? 'red' : s.signal === 'HOLD' ? 'amber' : 'green'} size="sm">{s.signal}</Badge>
                      <Badge color="blue" size="xs">{s.confidence}% confidence</Badge>
                    </div>
                    <p className="text-[10px] text-[rgb(var(--c-muted))] mt-0.5">Current: ₦{s.currentPrice.toLocaleString()} · Timeframe: {s.timeframe}</p>
                    {s.targetPrice && <p className="text-[10px] font-bold text-amber-600">Target: ₦{s.targetPrice.toLocaleString()}</p>}
                  </div>
                </div>
                <p className="text-xs text-[rgb(var(--c-muted))] mb-2">{s.reasoning}</p>
                <div className="flex items-center gap-2 p-2 bg-[rgb(var(--c-surface))] rounded-xl border border-[rgb(var(--c-border))]">
                  <span className="text-green-500 shrink-0">💡</span>
                  <p className="text-[10px] font-bold text-[rgb(var(--c-text))]">Recommended: {s.action}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'export_markets' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🌍 Export Market Intelligence" message="Access current export prices, tariff information, and buyer contacts for Nigerian agricultural exports to key markets." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Export-Ready Crops','3','green'],['Best Export Market','UK (Chilli +42%)','teal'],['Active Export Contracts','1','blue'],['Export Revenue Potential','$8,400/season','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="🌍 Export Price Comparison — Your Crops">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead><tr className="border-b border-[rgb(var(--c-border))]">
                  {['Crop','Local Price','UK Export','EU Export','UAE Export','USA Export','Best Market','Premium vs Local'].map(h => <th key={h} className="px-2 py-2 text-left font-extrabold text-[9px] uppercase text-[rgb(var(--c-muted))]">{h}</th>)}
                </tr></thead>
                <tbody className="divide-y divide-[rgb(var(--c-border))]">
                  {[
                    { crop:'Chilli (dried, kg)', local:'₦1,200', uk:'$4.20', eu:'€3.80', uae:'$3.60', usa:'$4.80', best:'USA', premium:'+84%' },
                    { crop:'Sesame (kg)', local:'₦1,800', uk:'$3.20', eu:'€2.90', uae:'$3.80', usa:'$3.10', best:'UAE', premium:'+62%' },
                    { crop:'Moringa powder (kg)', local:'₦4,200', uk:'$18.40', eu:'€16.80', uae:'$17.20', usa:'$20.40', best:'USA', premium:'+148%' },
                    { crop:'Hibiscus (dried, kg)', local:'₦3,600', uk:'$12.20', eu:'€11.60', uae:'$10.80', usa:'$13.40', best:'USA', premium:'+118%' },
                    { crop:'Cashew (W320, kg)', local:'₦2,800', uk:'$8.40', eu:'€7.80', uae:'$8.80', usa:'$9.20', best:'USA', premium:'+100%' },
                  ].map(r => (
                    <tr key={r.crop} className="hover:bg-[rgb(var(--c-bg))]">
                      <td className="px-2 py-2.5 font-bold">{r.crop}</td>
                      <td className="px-2 py-2.5 text-[rgb(var(--c-muted))]">{r.local}</td>
                      <td className="px-2 py-2.5">{r.uk}</td>
                      <td className="px-2 py-2.5">{r.eu}</td>
                      <td className="px-2 py-2.5">{r.uae}</td>
                      <td className="px-2 py-2.5">{r.usa}</td>
                      <td className="px-2 py-2.5"><Badge color="green" size="xs">{r.best}</Badge></td>
                      <td className="px-2 py-2.5 font-extrabold text-green-600">{r.premium}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </DataCard>
        </div>
      )}


      {tab === 'competitive_intel' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🕵️ Competitive Intelligence" message="Understand market structure, competitor positioning, and differentiation opportunities for your produce in key markets." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Markets Monitored','8 markets','green'],['Price Advantage (Rice)','₦240/bag above avg','teal'],['Market Share (Abuja Chilli)','~4.2%','blue'],['Export Competitiveness','Strong (28% premium)','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="🗺️ Competitive Position Map — Abuja Region Rice Market">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="space-y-3">
                <p className="text-xs font-bold uppercase text-[rgb(var(--c-muted))]">Key Competitors</p>
                {[
                  {name:'Sunrise Farms Ltd',size:'Large (28ha)',strengths:'Scale, Brand, Bank relationships',weaknesses:'High overhead, generic variety',price:'₦4,600/bag',cert:'GlobalG.A.P.',share:'~12%',threat:'medium'},
                  {name:'Abubakar Rice Farm',size:'Medium (18ha)',strengths:'Local network, low cost',weaknesses:'No certification, low quality',price:'₦4,100/bag',cert:'None',share:'~8%',threat:'low'},
                  {name:'GreenAg Cooperative',size:'Large (40ha group)',strengths:'Volume, NIRSAL loan access',weaknesses:'Inconsistent quality',price:'₦4,400/bag',cert:'Group certification',share:'~18%',threat:'medium'},
                  {name:'Imported Thai/Indian rice',size:'Import',strengths:'Price (when ₦weak), brand perception',weaknesses:'Import ban risk, high transport',price:'₦5,800–8,400/bag',cert:'—',share:'~15% Abuja',threat:'low'},
                ].map(c => (
                  <div key={c.name} className="p-3 rounded-xl border border-[rgb(var(--c-border))]">
                    <div className="flex justify-between items-start mb-1">
                      <p className="font-extrabold text-xs">{c.name}</p>
                      <Badge color={c.threat==='high'?'red':c.threat==='medium'?'amber':'gray'} size="xs">{c.threat} threat</Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-1 text-[9px]">
                      <span>{c.size}</span>
                      <span>Price: <b>{c.price}</b></span>
                      <span className="text-green-600">✓ {c.strengths}</span>
                      <span className="text-red-500">✗ {c.weaknesses}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="space-y-3">
                <p className="text-xs font-bold uppercase text-[rgb(var(--c-muted))]">Your Competitive Advantages</p>
                {[
                  {adv:'GlobalG.A.P. certification',detail:'Only 2 farms in Abuja region certified. Unlocks FoodMart, export, premium pricing.', value:'₦480+/bag premium', icon:'✅'},
                  {adv:'Precision agriculture (IoT + drone)',detail:'Consistent quality, traceable batches, lower rejection rate than competitors.', value:'4.2% reject vs 8% avg', icon:'🛰️'},
                  {adv:'Carbon negative operations',detail:'EU market interest in sustainable sourcing. Eligibility for green procurement contracts.', value:'+$2–5/kg export premium', icon:'🌍'},
                  {adv:'Reliable small-batch export',detail:'SpiceWorld UK relationship — competitors lack export logistics.', value:'28% price premium', icon:'✈️'},
                  {adv:'Traceability to field level',detail:'Batch-level traceability with harvest date, field, and operator records. Required for EU.', value:'EU market eligibility', icon:'📋'},
                ].map(a => (
                  <div key={a.adv} className="p-2.5 bg-green-50 dark:bg-green-900/10 border border-green-100 rounded-xl mb-2">
                    <div className="flex items-start gap-2">
                      <span className="text-xl shrink-0">{a.icon}</span>
                      <div>
                        <p className="font-extrabold text-xs text-green-700 dark:text-green-400">{a.adv}</p>
                        <p className="text-[9px] text-[rgb(var(--c-muted))]">{a.detail}</p>
                        <p className="text-[9px] font-bold text-green-600 mt-0.5">💰 Value: {a.value}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'buyer_intelligence' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🤝 Buyer Intelligence & Relationship Management" message="Track buyer requirements, relationship health, payment history, and pipeline opportunities for all current and potential buyers." dismissible/>
          <div className="space-y-4">
            {[
              {buyer:'FoodMart Superstores PLC',country:'Nigeria (Abuja, 5 stores)',commodities:['Rice (50kg bags)','Cabbage','Carrots'],current_volume:'500 bags rice/month',price:'₦4,800/bag',payment_terms:'Net 14',payment_history:100,relationship:4.9,contract_expiry:'Dec 31, 2023',opportunity:'Renewal + expansion to chilli. Volume 750 bags potentially.',priority:'strategic',contact:'Mrs Adaeze Nwosu — 0803-XXX-XXXX'},
              {buyer:'SpiceWorld Trading Ltd (UK)',country:'United Kingdom',commodities:['Dried chilli (Grade A)','Cayenne powder'],current_volume:'400kg/month',price:'$28/kg FOB',payment_terms:'L/C 30 days',payment_history:100,relationship:4.8,contract_expiry:'Spot + discussions',opportunity:'Annual supply agreement in negotiation. UAE branch interest.',priority:'strategic',contact:'James Turner — j.turner@spiceworld.co.uk'},
              {buyer:'Abuja Meat Co.',country:'Nigeria (Abuja)',commodities:['Cattle (Grade A)','Goats'],current_volume:'4 cattle/month',price:'₦580,000/head',payment_terms:'COD',payment_history:98,relationship:4.6,contract_expiry:'Rolling monthly',opportunity:'Increase to 8 cattle/month with breeding expansion.',priority:'growth',contact:'Mr Chidi Okafor — 0701-XXX-XXXX'},
            ].map(b => (
              <div key={b.buyer} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl overflow-hidden">
                <div className="flex items-center justify-between p-4 border-b border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))]">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-extrabold text-base">{b.buyer}</p>
                      <Badge color={b.priority==='strategic'?'green':'blue'} size="xs">{b.priority}</Badge>
                    </div>
                    <p className="text-[10px] text-[rgb(var(--c-muted))]">{b.country} · {b.contact}</p>
                  </div>
                  <div className="flex items-center gap-1 text-amber-400">
                    {'★★★★★'.slice(0,Math.round(b.relationship)).split('').map((s,i) => <span key={i} className="text-lg">{s}</span>)}
                    <span className="text-xs text-[rgb(var(--c-muted))] ml-1">{b.relationship}</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 p-4">
                  <div>
                    <p className="text-[9px] text-[rgb(var(--c-muted))] mb-1">Commodities</p>
                    <div className="flex flex-wrap gap-1">{b.commodities.map(c => <Badge key={c} color="teal" size="xs">{c}</Badge>)}</div>
                  </div>
                  <div>
                    <p className="text-[9px] text-[rgb(var(--c-muted))] mb-1">Current volume · Price</p>
                    <p className="font-bold text-xs">{b.current_volume}</p>
                    <p className="font-extrabold text-green-600 text-sm">{b.price}</p>
                  </div>
                  <div>
                    <p className="text-[9px] text-[rgb(var(--c-muted))] mb-1">Payment · History</p>
                    <p className="text-xs">{b.payment_terms}</p>
                    <Badge color={b.payment_history===100?'green':'amber'} size="xs">{b.payment_history}% on time</Badge>
                  </div>
                  <div>
                    <p className="text-[9px] text-[rgb(var(--c-muted))] mb-1">Opportunity</p>
                    <p className="text-[9px] text-blue-600 font-semibold">{b.opportunity}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'export_intelligence' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🌍 Export Market Intelligence" message="Real-time intelligence on international market opportunities, buyer requirements, tariffs, and regulatory entry conditions for Nigerian agricultural exports." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Active Export Markets','2 (UK, UAE pipeline)','green'],['Export Revenue (YTD)','$4,840','teal'],['Best Margin Market','UK (42% premium)','blue'],['New Market Opps','3 identified','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="🌍 Export Market Opportunities — Nigerian Chilli & Spices">
            <div className="space-y-4">
              {[
                {market:'🇬🇧 United Kingdom',status:'active',products:['Dried chilli (bird's eye)','Ground pepper'],demand:'High (growing African diaspora market)',price_premium:'+42% vs domestic',requirements:['EC 396/2005 MRL compliance','Plant health certificate (NAQS)','GlobalG.A.P. preferred','Phytosanitary certificate'],tariff:'0% (DCTS trade preference)',current_buyer:'SpiceWorld Ltd — verified',monthly_volume:'400 kg/month',est_annual:'$14,400/yr'},
                {market:'🇦🇪 United Arab Emirates',status:'pipeline',products:['Dried chilli','Ginger','Sesame seeds'],demand:'Very High (re-export hub for MENA)',price_premium:'+28% vs domestic',requirements:['ESMA food safety compliance','Halal certification preferred','Certificate of Origin','Import permit'],tariff:'5% (GCC standard)',current_buyer:'Gulf Spice Trading FZE (negotiating)',monthly_volume:'600 kg/month target',est_annual:'$18,000/yr potential'},
                {market:'🇩🇪 Germany',status:'opportunity',products:['Organic chilli','Sesame','Moringa powder'],demand:'High (organic premium market)',price_premium:'+65% organic premium',requirements:['EU Organic certification (ECOCERT)','EC 396/2005 MRL compliance','EUDR deforestation regulation compliance'],tariff:'0% (EPA trade preference)',current_buyer:'None — introduce via AgriExpo',monthly_volume:'200 kg/month target',est_annual:'$9,600/yr potential'},
              ].map(m => (
                <div key={m.market} className={`p-4 rounded-2xl border ${m.status==='active'?'border-green-200 bg-green-50/10':m.status==='pipeline'?'border-blue-200':'border-[rgb(var(--c-border))]'}`}>
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-extrabold text-base">{m.market}</p>
                        <Badge color={m.status==='active'?'green':m.status==='pipeline'?'blue':'teal'} size="xs">{m.status}</Badge>
                      </div>
                      <div className="flex gap-1 flex-wrap">
                        {m.products.map(p => <Badge key={p} color="gray" size="xs">{p}</Badge>)}
                      </div>
                    </div>
                    <div className="text-right shrink-0 ml-2">
                      <p className="font-extrabold text-green-600">{m.est_annual}</p>
                      <p className="text-[9px] text-[rgb(var(--c-muted))]">est. annual revenue</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 text-[9px] mb-2">
                    <div><p className="text-[rgb(var(--c-muted))]">Demand</p><p className="font-semibold">{m.demand}</p></div>
                    <div><p className="text-[rgb(var(--c-muted))]">Price Premium</p><p className="font-bold text-green-600">{m.price_premium}</p></div>
                    <div><p className="text-[rgb(var(--c-muted))]">Volume Target</p><p className="font-bold">{m.monthly_volume}</p></div>
                    <div><p className="text-[rgb(var(--c-muted))]">Tariff</p><p className="font-bold">{m.tariff}</p></div>
                  </div>
                  <div className="flex gap-3">
                    <div className="flex-1">
                      <p className="text-[8px] font-bold uppercase text-[rgb(var(--c-muted))] mb-1">Entry Requirements</p>
                      <div className="flex flex-wrap gap-1">{m.requirements.map(r => <span key={r} className="text-[8px] bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] px-1.5 py-0.5 rounded-full">{r}</span>)}</div>
                    </div>
                    <div className="shrink-0">
                      <p className="text-[8px] font-bold uppercase text-[rgb(var(--c-muted))] mb-1">Buyer</p>
                      <p className="text-[9px] font-semibold">{m.current_buyer}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'price_alerts' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🔔 Price Alert Engine" message="Set price triggers and get instantly notified when your crop prices reach target levels in key markets." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Active Price Alerts','8','green'],['Triggered Today','1 (rice hit ₦4,800)','amber'],['Markets Monitored','12','blue'],['Price Feed Update','Every 4h','teal']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="🔔 Price Alert Configuration">
            <div className="space-y-3">
              {[
                {crop:'Rice (50kg bag)',market:'Lagos Mile 12',current:4800,alert_above:5000,alert_below:3500,triggered:true,last_alert:'Today — hit ₦4,800 (above floor)'},
                {crop:'Chilli (kg)',market:'Abuja Wuse Market',current:2400,alert_above:3000,alert_below:1800,triggered:false,last_alert:'Oct 8 — ₦2,200 (below ceiling)'},
                {crop:'Chilli Export (kg)',market:'SpiceWorld UK (FOB)',current:28.50,alert_above:32,alert_below:24,triggered:false,last_alert:'Never triggered'},
                {crop:'Potato (50kg)',market:'Abuja local',current:8400,alert_above:10000,alert_below:6000,triggered:false,last_alert:'Sep 28 — ₦7,200'},
                {crop:'Cabbage (crate)',market:'FCT wholesale',current:9200,alert_above:12000,alert_below:5000,triggered:false,last_alert:'Never triggered'},
              ].map(alert => (
                <div key={alert.crop} className={`flex items-center justify-between p-3.5 rounded-2xl border ${alert.triggered?'border-amber-200 bg-amber-50/20':'border-[rgb(var(--c-border))]'}`}>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-extrabold text-sm">{alert.crop}</p>
                      {alert.triggered && <Badge color="amber" dot size="xs">triggered</Badge>}
                    </div>
                    <p className="text-[9px] text-[rgb(var(--c-muted))]">{alert.market} · Last: {alert.last_alert}</p>
                  </div>
                  <div className="flex items-center gap-4 text-xs">
                    <div className="text-center">
                      <p className="text-[rgb(var(--c-muted))] text-[8px]">Current</p>
                      <p className="font-extrabold text-lg">{typeof alert.current === 'number' && alert.current > 100 ? '₦' : '$'}{alert.current.toLocaleString()}</p>
                    </div>
                    <div className="space-y-1 text-[9px]">
                      <p className="text-green-600">▲ Alert above: <span className="font-bold">{alert.alert_above.toLocaleString()}</span></p>
                      <p className="text-red-500">▼ Alert below: <span className="font-bold">{alert.alert_below.toLocaleString()}</span></p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <Button size="sm" className="mt-3" onClick={() => toast.success('New price alert created')}>Add Price Alert</Button>
          </DataCard>
        </div>
      )}

    </div>
  );
}
