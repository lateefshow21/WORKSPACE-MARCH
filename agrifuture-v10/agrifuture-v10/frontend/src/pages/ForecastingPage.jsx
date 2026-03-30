import { useState, useMemo } from 'react';
import { TrendingUp, TrendingDown, Calendar, Download, RefreshCw, AlertTriangle, CheckCircle, Target, BarChart2, Zap, DollarSign, Leaf, Droplets, ThermometerSun, Package } from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, ComposedChart, Legend, ReferenceLine, ScatterChart, Scatter, PieChart, Pie, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';
import { PageHeader, StatCard, Button, Badge, Tabs, DataCard, ProgressBar, AlertBanner, Modal, FormField, Input, Select, LiveBadge } from '../components/ui/index.jsx';
import { useToast } from '../context/ToastContext';

const CROPS = ['Rice','Maize','Tomato','Chilli','Cassava','Soybean'];
const SCENARIOS = ['optimistic','base','pessimistic'];
const SCENARIO_COLORS = { optimistic:'#22c55e', base:'#3b82f6', pessimistic:'#f59e0b' };

const yieldForecastData = [
  { month: 'Oct', rice: 4.2, maize: 3.8, tomato: 28, chilli: 9.5, actual_rice: 4.0 },
  { month: 'Nov', rice: 4.5, maize: 4.1, tomato: 30, chilli: 10.2, actual_rice: 4.3 },
  { month: 'Dec', rice: 4.8, maize: 4.4, tomato: 32, chilli: 11.0 },
  { month: 'Jan', rice: 4.6, maize: 4.2, tomato: 29, chilli: 10.5 },
  { month: 'Feb', rice: 4.3, maize: 3.9, tomato: 27, chilli: 9.8 },
  { month: 'Mar', rice: 4.7, maize: 4.5, tomato: 31, chilli: 11.2 },
];

const priceData = [
  { week: 'W1', rice: 450, maize: 280, tomato: 320, chilli: 1800 },
  { week: 'W2', rice: 462, maize: 275, tomato: 345, chilli: 1850 },
  { week: 'W3', rice: 455, maize: 290, tomato: 330, chilli: 1900 },
  { week: 'W4', rice: 480, maize: 285, tomato: 360, chilli: 1780 },
  { week: 'W5', rice: 495, maize: 295, tomato: 355, chilli: 1820 },
  { week: 'W6', rice: 488, maize: 300, tomato: 370, chilli: 1950 },
  { week: 'W7', rice: 502, maize: 288, tomato: 385, chilli: 2000 },
  { week: 'W8', rice: 515, maize: 305, tomato: 400, chilli: 2050, forecast: true },
  { week: 'W9', rice: 528, maize: 312, tomato: 415, chilli: 2100, forecast: true },
  { week: 'W10', rice: 520, maize: 308, tomato: 408, chilli: 2080, forecast: true },
];

const revenueProjection = [
  { month: 'Oct', optimistic: 85000, base: 72000, pessimistic: 58000, actual: 70000 },
  { month: 'Nov', optimistic: 92000, base: 78000, pessimistic: 63000, actual: 75000 },
  { month: 'Dec', optimistic: 105000, base: 89000, pessimistic: 71000 },
  { month: 'Jan', optimistic: 98000, base: 83000, pessimistic: 67000 },
  { month: 'Feb', optimistic: 88000, base: 75000, pessimistic: 60000 },
  { month: 'Mar', optimistic: 112000, base: 95000, pessimistic: 76000 },
];

const riskFactors = [
  { factor: 'Drought Risk', current: 28, max: 100, color: 'amber', icon: '☀️', impact: 'Medium' },
  { factor: 'Pest Pressure', current: 62, max: 100, color: 'red', icon: '🐛', impact: 'High' },
  { factor: 'Market Volatility', current: 35, max: 100, color: 'amber', icon: '📈', impact: 'Medium' },
  { factor: 'Labour Shortage', current: 18, max: 100, color: 'green', icon: '👷', impact: 'Low' },
  { factor: 'Input Cost Inflation', current: 45, max: 100, color: 'amber', icon: '💰', impact: 'Medium' },
  { factor: 'Flood Risk', current: 12, max: 100, color: 'green', icon: '🌊', impact: 'Low' },
];

const cropRadar = [
  { metric: 'Yield Potential', rice: 85, maize: 70, tomato: 90 },
  { metric: 'Market Demand', rice: 92, maize: 80, tomato: 88 },
  { metric: 'Profit Margin', rice: 65, maize: 72, tomato: 85 },
  { metric: 'Risk Level', rice: 30, maize: 45, tomato: 65 },
  { metric: 'Water Efficiency', rice: 45, maize: 75, tomato: 60 },
  { metric: 'Ease of Cultivation', rice: 80, maize: 85, tomato: 55 },
];

export default function ForecastingPage() {
  const toast = useToast();
  const [tab, setTab] = useState('yield');
  const [scenario, setScenario] = useState('base');
  const [selectedCrop, setSelectedCrop] = useState('Rice');
  const [modelOpen, setModelOpen] = useState(false);
  const [modelForm, setModelForm] = useState({ crop: 'Rice', area: '', irrigationType: 'drip', soilPh: '', fertilizer: 'NPK', season: 'Oct-Jan' });
  const [modelResult, setModelResult] = useState(null);
  const [running, setRunning] = useState(false);

  const sf = (k, v) => setModelForm(p => ({ ...p, [k]: v }));

  const runModel = async () => {
    if (!modelForm.area) return toast.error('Enter field area to model.');
    setRunning(true);
    await new Promise(r => setTimeout(r, 1800));
    const base = { Rice: 4.5, Maize: 3.8, Tomato: 28, Chilli: 10, Cassava: 18, Soybean: 2.2 }[modelForm.crop] || 4;
    const area = parseFloat(modelForm.area);
    const yieldPerHa = base * (0.85 + Math.random() * 0.3);
    setModelResult({
      crop: modelForm.crop,
      area,
      yieldPerHa: yieldPerHa.toFixed(2),
      totalYield: (yieldPerHa * area).toFixed(1),
      revenuePerHa: (yieldPerHa * 450).toFixed(0),
      totalRevenue: (yieldPerHa * area * 450).toFixed(0),
      confidence: 75 + Math.floor(Math.random() * 20),
      harvestDate: new Date(Date.now() + 90 * 86400000).toLocaleDateString(),
      risks: ['Monitor for late blight', 'Ensure adequate drainage in rainy weeks', 'Apply foliar spray at flowering'],
    });
    setRunning(false);
  };

  const CT = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-3 shadow-xl text-xs">
        <p className="font-bold mb-1.5">{label}</p>
        {payload.map(p => <p key={p.name} style={{ color: p.color || p.stroke || '#22c55e' }}>{p.name}: <strong>{typeof p.value === 'number' ? p.value.toLocaleString() : p.value}</strong></p>)}
      </div>
    );
  };
  const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#14b8a6'];

  const projectedRevenue = useMemo(() => {
    const r = revenueProjection.find(r => !r.actual);
    return r ? r[scenario] : 0;
  }, [scenario]);

  return (
    <div className="p-4 lg:p-6">
      <PageHeader
        title="Yield & Revenue Forecasting"
        subtitle="AI-powered predictions for crop yields, market prices, and financial performance"
        actions={<>
          <LiveBadge label="Model Updated" color="blue" />
          <div className="flex bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] rounded-xl overflow-hidden">
            {SCENARIOS.map(s => (
              <button key={s} onClick={() => setScenario(s)}
                className={`px-3 py-1.5 text-xs font-bold capitalize transition ${scenario === s ? 'bg-green-600 text-white' : 'text-[rgb(var(--c-muted))] hover:text-green-600'}`}>{s}</button>
            ))}
          </div>
          <Button variant="secondary" size="sm" icon={<Download className="w-4 h-4" />} onClick={() => toast.success('Forecast exported!')}>Export</Button>
          <Button icon={<Zap className="w-4 h-4" />} onClick={() => setModelOpen(true)}>Run Model</Button>
        </>}
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
        <StatCard label="Projected Revenue" value={`$${(projectedRevenue / 1000).toFixed(0)}K`} subtitle={`${scenario} scenario`} color="green" />
        <StatCard label="Avg Yield Forecast" value="4.6 t/ha" subtitle="Rice, current season" color="blue" />
        <StatCard label="Price Trend" value="+12%" subtitle="Rice vs last month" color="teal" />
        <StatCard label="Forecast Accuracy" value="91%" subtitle="Last 6 forecasts" color="purple" />
      </div>

      {riskFactors.some(r => r.current > 55) && (
        <div className="mb-4">
          <AlertBanner type="warning" title="High-risk factor detected" message={`${riskFactors.find(r => r.current > 55)?.factor} is elevated. Review mitigation steps in the Risk tab.`} dismissible />
        </div>
      )}

      <div className="mb-4">
        <Tabs tabs={[
          { value: 'yield', label: '🌾 Yield Forecast' },
          { value: 'price', label: '💰 Price Forecast' },
          { value: 'revenue', label: '📈 Revenue Projection' },
          { value: 'risk', label: '⚠️ Risk Analysis' },
          { value: 'compare', label: '📊 Crop Comparison' },
          { value: 'carbon_forecast', label: '🌍 Carbon Forecast' },
          { value: 'market_forecast', label: '📊 Market Forecast' },
          { value: 'scenario_planner', label: '🎯 Scenario Planner' },
        ]} active={tab} onChange={setTab} variant="underline" />
      </div>

      {/* YIELD FORECAST */}
      {tab === 'yield' && (
        <div className="space-y-5">
          <div className="flex gap-2 mb-2">
            {CROPS.map(c => (
              <button key={c} onClick={() => setSelectedCrop(c)}
                className={`px-3 py-1.5 text-xs font-bold rounded-xl transition ${selectedCrop === c ? 'bg-green-600 text-white' : 'bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] text-[rgb(var(--c-muted))] hover:text-green-600'}`}>{c}</button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title={`${selectedCrop} Yield Forecast (t/ha) — 6 Months`}>
              <ResponsiveContainer width="100%" height={220}>
                <ComposedChart data={yieldForecastData}>
                  <defs>
                    <linearGradient id="gYield" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22c55e" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CT />} />
                  <Legend iconSize={8} wrapperStyle={{ fontSize: 10 }} />
                  <Area type="monotone" dataKey="rice" name="Forecast" stroke="#22c55e" fill="url(#gYield)" strokeWidth={2} strokeDasharray="0" />
                  <Line type="monotone" dataKey="actual_rice" name="Actual" stroke="#3b82f6" strokeWidth={2} dot={{ r: 4, fill: '#3b82f6' }} />
                  <ReferenceLine y={4.0} stroke="#f59e0b" strokeDasharray="4 4" label={{ value: 'Target', fontSize: 9, fill: '#f59e0b' }} />
                </ComposedChart>
              </ResponsiveContainer>
            </DataCard>

            <DataCard title="Multi-Crop Yield Overview">
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={yieldForecastData} barSize={10}>
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CT />} />
                  <Legend iconSize={8} wrapperStyle={{ fontSize: 10 }} />
                  <Bar dataKey="rice" name="Rice (t/ha)" fill="#22c55e" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="maize" name="Maize (t/ha)" fill="#f59e0b" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </DataCard>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {CROPS.map((crop, i) => {
              const yieldVal = [4.6, 4.1, 29.5, 10.2, 19.2, 2.4][i];
              const trend = ['+8%', '+5%', '+12%', '-3%', '+6%', '+2%'][i];
              const up = !trend.startsWith('-');
              return (
                <div key={crop} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <p className="font-extrabold text-sm text-[rgb(var(--c-text))]">{crop}</p>
                    <span className={`text-xs font-bold flex items-center gap-1 ${up ? 'text-green-600' : 'text-red-500'}`}>
                      {up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}{trend}
                    </span>
                  </div>
                  <p className="text-3xl font-black text-[rgb(var(--c-text))]">{yieldVal}</p>
                  <p className="text-xs text-[rgb(var(--c-muted))]">t/ha projected</p>
                  <ProgressBar value={yieldVal} max={35} color={up ? 'green' : 'amber'} height="h-1.5" className="mt-2" />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* PRICE FORECAST */}
      {tab === 'price' && (
        <div className="space-y-5">
          <DataCard title="Crop Price Trends + 3-Week Forecast (₦/50kg bag)">
            <ResponsiveContainer width="100%" height={280}>
              <ComposedChart data={priceData}>
                <XAxis dataKey="week" tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CT />} />
                <Legend iconSize={8} wrapperStyle={{ fontSize: 10 }} />
                <ReferenceLine x="W8" stroke="#94a3b8" strokeDasharray="6 3" label={{ value: 'Forecast →', fontSize: 9, fill: '#94a3b8' }} />
                <Line type="monotone" dataKey="rice" name="Rice" stroke="#22c55e" strokeWidth={2.5} dot={false} />
                <Line type="monotone" dataKey="maize" name="Maize" stroke="#f59e0b" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="tomato" name="Tomato" stroke="#ef4444" strokeWidth={2} dot={false} strokeDasharray="5 2" />
              </ComposedChart>
            </ResponsiveContainer>
          </DataCard>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { crop: 'Rice', price: '₦515', change: '+14.4%', up: true, next: '₦528', icon: '🌾' },
              { crop: 'Maize', price: '₦305', change: '+8.9%', up: true, next: '₦312', icon: '🌽' },
              { crop: 'Tomato', price: '₦400', change: '+25%', up: true, next: '₦415', icon: '🍅' },
              { crop: 'Chilli', price: '₦2,050', change: '+13.9%', up: true, next: '₦2,100', icon: '🌶️' },
            ].map(c => (
              <div key={c.crop} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-4">
                <p className="text-2xl mb-2">{c.icon}</p>
                <p className="font-extrabold text-sm text-[rgb(var(--c-text))]">{c.crop}</p>
                <p className="text-2xl font-black text-[rgb(var(--c-text))]">{c.price}</p>
                <p className="text-xs text-[rgb(var(--c-muted))] mb-1">per 50kg bag</p>
                <div className="flex items-center justify-between text-xs">
                  <span className={`font-bold ${c.up ? 'text-green-600' : 'text-red-500'}`}>{c.change} vs last month</span>
                </div>
                <div className="mt-2 pt-2 border-t border-[rgb(var(--c-border))]">
                  <p className="text-[10px] text-[rgb(var(--c-muted))]">Next week forecast</p>
                  <p className="text-sm font-extrabold text-blue-600">{c.next}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* REVENUE PROJECTION */}
      {tab === 'revenue' && (
        <div className="space-y-5">
          <DataCard title={`Revenue Projection — All Scenarios (${scenario} highlighted)`}>
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={revenueProjection}>
                <defs>
                  {SCENARIOS.map(s => (
                    <linearGradient key={s} id={`g${s}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={SCENARIO_COLORS[s]} stopOpacity={s === scenario ? 0.25 : 0.08} />
                      <stop offset="95%" stopColor={SCENARIO_COLORS[s]} stopOpacity={0} />
                    </linearGradient>
                  ))}
                </defs>
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v / 1000).toFixed(0)}K`} />
                <Tooltip content={<CT />} />
                <Legend iconSize={8} wrapperStyle={{ fontSize: 10 }} />
                {SCENARIOS.map(s => (
                  <Area key={s} type="monotone" dataKey={s} name={s.charAt(0).toUpperCase() + s.slice(1)}
                    stroke={SCENARIO_COLORS[s]} fill={`url(#g${s})`}
                    strokeWidth={s === scenario ? 2.5 : 1.5}
                    strokeDasharray={s === 'base' ? '0' : s === 'optimistic' ? '0' : '4 4'} />
                ))}
                <Bar dataKey="actual" name="Actual" fill="#1e40af" fillOpacity={0.7} />
              </AreaChart>
            </ResponsiveContainer>
          </DataCard>

          <div className="grid grid-cols-3 gap-4">
            {SCENARIOS.map(s => {
              const total = revenueProjection.reduce((acc, r) => acc + (r[s] || 0), 0);
              return (
                <div key={s} className={`rounded-2xl p-5 border-2 ${scenario === s ? 'border-green-400 bg-green-50 dark:bg-green-900/10' : 'border-[rgb(var(--c-border))] bg-[rgb(var(--c-surface))]'}`}>
                  <p className="text-xs font-extrabold uppercase text-[rgb(var(--c-muted))] mb-1 capitalize">{s}</p>
                  <p className="text-3xl font-black" style={{ color: SCENARIO_COLORS[s] }}>${(total / 1000).toFixed(0)}K</p>
                  <p className="text-xs text-[rgb(var(--c-muted))]">6-month projected revenue</p>
                  <button onClick={() => setScenario(s)} className={`mt-3 px-3 py-1.5 w-full text-xs font-bold rounded-xl transition ${scenario === s ? 'bg-green-600 text-white' : 'bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] text-[rgb(var(--c-muted))]'}`}>
                    {scenario === s ? '✓ Active' : 'Use This Scenario'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* RISK ANALYSIS */}
      {tab === 'risk' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="Risk Factor Gauge">
              <div className="space-y-4">
                {riskFactors.map(r => (
                  <div key={r.factor} className="flex items-center gap-3">
                    <span className="text-xl w-8 text-center shrink-0">{r.icon}</span>
                    <div className="flex-1">
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-bold text-[rgb(var(--c-text))]">{r.factor}</span>
                        <Badge color={r.color} size="xs">{r.impact}</Badge>
                      </div>
                      <div className="flex items-center gap-2">
                        <ProgressBar value={r.current} max={100} color={r.color} height="h-2" className="flex-1" />
                        <span className={`text-xs font-extrabold w-8 text-right ${r.color === 'red' ? 'text-red-600' : r.color === 'amber' ? 'text-amber-600' : 'text-green-600'}`}>{r.current}%</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </DataCard>

            <DataCard title="Risk Mitigation Recommendations">
              <div className="space-y-3">
                {riskFactors.filter(r => r.current > 30).map(r => (
                  <div key={r.factor} className={`p-3.5 rounded-xl border ${r.current > 55 ? 'border-red-200 bg-red-50 dark:bg-red-900/10' : 'border-amber-200 bg-amber-50 dark:bg-amber-900/10'}`}>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-base">{r.icon}</span>
                      <p className="font-extrabold text-sm text-[rgb(var(--c-text))]">{r.factor}</p>
                      <Badge color={r.color} size="xs">{r.current}%</Badge>
                    </div>
                    <p className="text-xs text-[rgb(var(--c-muted))]">
                      {r.factor === 'Pest Pressure' && 'Increase scouting frequency to daily. Prepare emergency spray protocol with Imidacloprid 200SL.'}
                      {r.factor === 'Drought Risk' && 'Pre-fill water storage before dry spell. Activate deficit irrigation protocol for non-critical growth stages.'}
                      {r.factor === 'Market Volatility' && 'Consider forward contracts with 2-3 buyers. Stage sales over 3-week period to average price.'}
                      {r.factor === 'Input Cost Inflation' && 'Bulk purchase inputs 30 days before season. Explore cooperative buying with neighbouring farms.'}
                    </p>
                  </div>
                ))}
                {riskFactors.filter(r => r.current > 30).length === 0 && (
                  <div className="text-center py-8"><p className="text-3xl">✅</p><p className="text-sm font-bold text-green-600 mt-2">All risks within normal range</p></div>
                )}
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* CROP COMPARISON */}
      {tab === 'compare' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="Crop Performance Radar — Top 3 Crops">
              <ResponsiveContainer width="100%" height={260}>
                <RadarChart data={cropRadar}>
                  <PolarGrid strokeDasharray="3 3" stroke="rgb(var(--c-border))" />
                  <PolarAngleAxis dataKey="metric" tick={{ fontSize: 9, fill: 'rgb(var(--c-muted))' }} />
                  <PolarRadiusAxis tick={{ fontSize: 8, fill: 'rgb(var(--c-muted))' }} domain={[0, 100]} />
                  <Tooltip content={<CT />} />
                  <Legend iconSize={8} wrapperStyle={{ fontSize: 10 }} />
                  <Radar name="Rice" dataKey="rice" stroke="#22c55e" fill="#22c55e" fillOpacity={0.15} strokeWidth={2} />
                  <Radar name="Maize" dataKey="maize" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.15} strokeWidth={2} />
                  <Radar name="Tomato" dataKey="tomato" stroke="#ef4444" fill="#ef4444" fillOpacity={0.15} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            </DataCard>

            <DataCard title="Projected ROI by Crop (per hectare)">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={[
                  { crop: 'Rice', cost: 1800, revenue: 2070, profit: 270 },
                  { crop: 'Maize', cost: 1200, revenue: 1710, profit: 510 },
                  { crop: 'Tomato', cost: 2400, revenue: 4425, profit: 2025 },
                  { crop: 'Chilli', crop2: 'Chilli', cost: 3200, revenue: 9180, profit: 5980 },
                  { crop: 'Cassava', cost: 900, revenue: 2880, profit: 1980 },
                  { crop: 'Soybean', cost: 800, revenue: 1320, profit: 520 },
                ]} barSize={14}>
                  <XAxis dataKey="crop" tick={{ fontSize: 9, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 9, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}`} />
                  <Tooltip content={<CT />} />
                  <Legend iconSize={8} wrapperStyle={{ fontSize: 10 }} />
                  <Bar dataKey="cost" name="Cost/ha" fill="#ef4444" fillOpacity={0.7} radius={[3, 3, 0, 0]} />
                  <Bar dataKey="revenue" name="Revenue/ha" fill="#22c55e" fillOpacity={0.8} radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </DataCard>
          </div>
        </div>
      )}

      {tab === 'scenario_planner' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🎯 What-If Scenario Planner" message="Model different farm management decisions and see projected financial and environmental outcomes before committing." dismissible/>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="⚙️ Build a Scenario">
              <div className="space-y-4">
                <FormField label="Scenario Name"><Input placeholder="e.g. Expand Rice by 2ha + Drip Irrigation"/></FormField>
                <div className="grid grid-cols-2 gap-3">
                  <FormField label="Crop Mix Change"><Select><option>Add 2ha Rice</option><option>Switch to Cassava</option><option>Add Greenhouse</option></Select></FormField>
                  <FormField label="Irrigation"><Select><option>Install Drip (all)</option><option>Add Borehole</option><option>No change</option></Select></FormField>
                  <FormField label="Input Level"><Select><option>Organic only</option><option>Conventional</option><option>Precision (sensor-guided)</option></Select></FormField>
                  <FormField label="Labour Model"><Select><option>Current team</option><option>Add 3 workers</option><option>Mechanise harvest</option></Select></FormField>
                </div>
                <Button fullWidth onClick={() => toast.success('Running scenario simulation...')}>Run Scenario Simulation</Button>
              </div>
            </DataCard>
            <DataCard title="📊 Saved Scenarios — Comparison">
              <div className="space-y-3">
                {[
                  { name:'Current Operations (Baseline)', revenue:86200, cost:56800, profit:29400, carbon:'2.1 tCO₂e', score:68 },
                  { name:'Drip Irrigation + 2ha Rice', revenue:112400, cost:68200, profit:44200, carbon:'2.8 tCO₂e', score:74 },
                  { name:'Organic Transition (3yr)', revenue:94800, cost:52100, profit:42700, carbon:'-0.4 tCO₂e', score:88 },
                  { name:'Greenhouse Tomato Addition', revenue:128600, cost:84200, profit:44400, carbon:'3.2 tCO₂e', score:71 },
                ].map((s, i) => (
                  <div key={s.name} className={`p-3.5 rounded-2xl border ${i===0?'border-gray-300 bg-gray-50 dark:bg-gray-900/20':'border-green-200 bg-green-50/20 dark:bg-green-900/5'}`}>
                    <div className="flex items-start justify-between mb-2">
                      <p className="font-extrabold text-xs">{s.name}</p>
                      {i > 0 && <Badge color={s.profit > 29400 ? 'green' : 'red'} size="xs">{s.profit > 29400 ? `+$${(s.profit-29400).toLocaleString()}` : 'Lower'}</Badge>}
                    </div>
                    <div className="grid grid-cols-4 gap-2 text-[9px]">
                      <div><p className="text-[rgb(var(--c-muted))]">Revenue</p><p className="font-bold text-green-600">${(s.revenue/1000).toFixed(0)}k</p></div>
                      <div><p className="text-[rgb(var(--c-muted))]">Cost</p><p className="font-bold text-red-500">${(s.cost/1000).toFixed(0)}k</p></div>
                      <div><p className="text-[rgb(var(--c-muted))]">Profit</p><p className="font-bold">${(s.profit/1000).toFixed(0)}k</p></div>
                      <div><p className="text-[rgb(var(--c-muted))]">Carbon</p><p className="font-bold text-teal-600">{s.carbon}</p></div>
                    </div>
                  </div>
                ))}
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* Yield Model Modal */}
      <Modal isOpen={modelOpen} onClose={() => setModelOpen(false)} title="Run Yield Model" subtitle="AI-powered yield prediction for your field parameters" size="lg">
        <div className="space-y-5">
          {modelResult ? (
            <div className="space-y-4">
              <div className="bg-green-50 dark:bg-green-900/10 border border-green-200 rounded-2xl p-5 text-center">
                <p className="text-lg font-extrabold text-green-700 mb-1">Yield Prediction Complete</p>
                <p className="text-5xl font-black text-green-600 mb-1">{modelResult.totalYield} t</p>
                <p className="text-sm text-green-700">Total yield from {modelResult.area} ha of {modelResult.crop}</p>
                <div className="flex items-center justify-center gap-2 mt-2">
                  <span className="text-xs text-green-700 font-bold">AI Confidence:</span>
                  <ProgressBar value={modelResult.confidence} max={100} color="green" height="h-2" className="w-24" />
                  <span className="text-xs font-extrabold text-green-700">{modelResult.confidence}%</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[rgb(var(--c-bg))] rounded-xl p-3 text-center"><p className="text-xs text-[rgb(var(--c-muted))]">Yield/ha</p><p className="text-xl font-extrabold text-[rgb(var(--c-text))]">{modelResult.yieldPerHa} t</p></div>
                <div className="bg-[rgb(var(--c-bg))] rounded-xl p-3 text-center"><p className="text-xs text-[rgb(var(--c-muted))]">Harvest Date</p><p className="text-sm font-extrabold text-[rgb(var(--c-text))]">{modelResult.harvestDate}</p></div>
                <div className="bg-[rgb(var(--c-bg))] rounded-xl p-3 text-center"><p className="text-xs text-[rgb(var(--c-muted))]">Revenue/ha</p><p className="text-xl font-extrabold text-green-600">${modelResult.revenuePerHa}</p></div>
                <div className="bg-[rgb(var(--c-bg))] rounded-xl p-3 text-center"><p className="text-xs text-[rgb(var(--c-muted))]">Total Revenue</p><p className="text-xl font-extrabold text-green-600">${parseInt(modelResult.totalRevenue).toLocaleString()}</p></div>
              </div>
              <div className="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 rounded-xl p-3">
                <p className="text-xs font-extrabold text-amber-700 mb-2">⚠️ Key Risks to Monitor</p>
                {modelResult.risks.map((r, i) => <p key={i} className="text-xs text-amber-700 flex gap-2 mb-1"><span>•</span>{r}</p>)}
              </div>
              <div className="flex gap-3">
                <Button variant="secondary" onClick={() => setModelResult(null)} className="flex-1">Run Another</Button>
                <Button onClick={() => { setModelOpen(false); setModelResult(null); toast.success('Prediction saved to forecasts!'); }} className="flex-1">Save Prediction</Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField label="Crop"><Select value={modelForm.crop} onChange={e => sf('crop', e.target.value)}>{CROPS.map(c => <option key={c}>{c}</option>)}</Select></FormField>
                <FormField label="Field Area (ha)" required><Input type="number" value={modelForm.area} onChange={e => sf('area', e.target.value)} placeholder="e.g. 3.5" /></FormField>
                <FormField label="Irrigation Type"><Select value={modelForm.irrigationType} onChange={e => sf('irrigationType', e.target.value)}><option value="drip">Drip</option><option value="sprinkler">Sprinkler</option><option value="flood">Flood</option><option value="rainfed">Rain-fed</option></Select></FormField>
                <FormField label="Soil pH"><Input type="number" step="0.1" value={modelForm.soilPh} onChange={e => sf('soilPh', e.target.value)} placeholder="6.5" /></FormField>
                <FormField label="Fertilizer Plan"><Select value={modelForm.fertilizer} onChange={e => sf('fertilizer', e.target.value)}><option>NPK</option><option>Organic</option><option>Urea Only</option><option>None</option></Select></FormField>
                <FormField label="Target Season"><Select value={modelForm.season} onChange={e => sf('season', e.target.value)}><option>Oct-Jan</option><option>Feb-May</option><option>Jun-Sep</option></Select></FormField>
              </div>
              <div className="flex justify-end gap-3">
                <Button variant="ghost" onClick={() => setModelOpen(false)}>Cancel</Button>
                <Button onClick={runModel} loading={running} icon={<Zap className="w-4 h-4" />}>Run AI Forecast</Button>
              </div>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
