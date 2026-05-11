import { useState, useEffect, useMemo, useCallback } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area, LineChart, Line, Legend, ComposedChart, ReferenceLine } from 'recharts';
import { TrendingUp, TrendingDown, Droplets, Bug, RefreshCw, Layers, DollarSign, CheckSquare, Cpu, ChevronRight, Zap, Package, ShoppingCart, Sun, ArrowUpRight, ArrowDownRight, Activity, Bell, Calendar, Target, BarChart2, Plus, FileText, Beef, Truck, ShieldCheck, MapPin, Thermometer, Wind, Bot, Map, FlaskConical, Command, Settings, Leaf, AlertTriangle, Wifi, BatteryMedium, GitBranch, Globe } from 'lucide-react';
import { StatCard, Badge, Button, AlertBanner, ProgressBar, DataCard, Tooltip as UITooltip, QuickActionGrid, ActivityFeed, MiniCalendar, LiveBadge, NotificationPanel, ValueTrend, GaugeChart, SplitStat, CompareBar, KPICard, CommandPalette, WeatherWidget, FinancialSummaryWidget, ChecklistWidget, MetricRing, LiveFeed, StockTicker, DualRingGauge, CropHealthCard } from '../components/ui/index.jsx';
import { dashboardApi, analyticsApi } from '../lib/api';

const CROP_EMOJIS = { Rice:'🌾', Potato:'🥔', Chilli:'🌶️', Cabbage:'🥬', Tomato:'🍅', Wheat:'🌾', Corn:'🌽', Yam:'🍠', Cassava:'🥔' };
const GRID_COLORS = { planted:'#16a34a', ready:'#86efac', empty:'#e5e7eb', harvested:'#f97316', fallow:'#d1d5db' };
const GRID_DARK   = { planted:'#15803d', ready:'#4ade80', empty:'#1e293b', harvested:'#c2410c', fallow:'#374151' };

function FieldHeatmap({ field, dark, onClick }) {
  const gc = dark ? GRID_DARK : GRID_COLORS;
  const hs = field.healthScore;
  const hColor = hs >= 80 ? 'text-green-500' : hs >= 60 ? 'text-amber-500' : 'text-red-500';
  const mColor = field.soilMoisture >= 60 ? 'text-blue-500' : field.soilMoisture >= 40 ? 'text-amber-500' : 'text-red-500';
  return (
    <div onClick={onClick} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-4 shadow-sm hover:shadow-md transition-all group cursor-pointer hover:border-green-200">
      <div className="flex items-start justify-between mb-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400 px-2 py-0.5 rounded-full">{field.code}</span>
            <span className={`text-[10px] font-semibold capitalize px-2 py-0.5 rounded-full ${field.status === 'active' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' : field.status === 'fallow' ? 'bg-gray-100 text-gray-500' : 'bg-amber-100 text-amber-600'}`}>{field.status}</span>
          </div>
          <p className="text-sm font-bold text-[rgb(var(--c-text))] mt-1 group-hover:text-green-600 transition">{field.name}</p>
          {field.currentCrop && <p className="text-xs text-[rgb(var(--c-muted))]">{CROP_EMOJIS[field.currentCrop] || '🌱'} {field.currentCrop}</p>}
        </div>
        <div className="text-right">
          <p className="text-xs text-[rgb(var(--c-muted))]">{field.size} ha</p>
          {field.daysToHarvest > 0 && <p className="text-[10px] font-bold text-orange-500 mt-0.5">🌾 {field.daysToHarvest}d</p>}
        </div>
      </div>
      <div className="grid gap-0.5 mb-3" style={{ gridTemplateColumns: `repeat(${field.grid[0]?.length || 4}, 1fr)` }}>
        {field.grid.flatMap((row, ri) => row.map((cell, ci) => (
          <UITooltip key={`${ri}-${ci}`} text={cell}>
            <div className="aspect-square rounded-sm transition-transform group-hover:scale-[1.02]" style={{ backgroundColor: gc[cell] || gc.empty }} />
          </UITooltip>
        )))}
      </div>
      <div className="grid grid-cols-3 gap-2 text-[10px]">
        <div className={`flex items-center gap-1 ${hColor}`}><span className="font-bold">❤ {hs}%</span><span className="text-[rgb(var(--c-muted))]">health</span></div>
        <div className={`flex items-center gap-1 ${mColor}`}><span className="font-bold">💧 {field.soilMoisture}%</span></div>
        <div className="text-right text-[rgb(var(--c-muted))]">{field.lastWatered}</div>
      </div>
      {field.pestRisk && field.pestRisk !== 'low' && (
        <div className={`mt-2 text-[9px] font-bold px-2 py-1 rounded-lg ${field.pestRisk === 'critical' ? 'bg-red-100 text-red-600' : field.pestRisk === 'high' ? 'bg-orange-100 text-orange-600' : 'bg-amber-100 text-amber-600'}`}>
          🐛 {field.pestRisk} pest risk
        </div>
      )}
    </div>
  );
}

const CT = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-3 shadow-xl text-xs">
      <p className="font-bold text-[rgb(var(--c-text))] mb-1.5">{label}</p>
      {payload.map(p => <p key={p.name} style={{ color: p.color }} className="flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: p.color }} />
        {p.name}: <span className="font-bold ml-auto">{typeof p.value === 'number' ? p.value.toLocaleString() : p.value}</span>
      </p>)}
    </div>
  );
};

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chartPeriod, setChartPeriod] = useState('12m');
  const [refreshing, setRefreshing] = useState(false);
  const [dark] = useState(() => document.documentElement.classList.contains('dark'));
  const [predOpen, setPredOpen] = useState(false);
  const [activeKpi, setActiveKpi] = useState(null);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [selectedAlertId, setSelectedAlertId] = useState(null);
  const [checklistItems, setChecklistItems] = useState([
    { label: 'Morning field inspection — Field X', done: true, priority: 'high' },
    { label: 'Log fertilizer application — Field M', done: false, priority: 'high' },
    { label: 'Check irrigation valves — Field Z', done: false, priority: 'medium' },
    { label: 'Update harvest records', done: false, priority: 'low' },
    { label: 'Review weekly financial summary', done: false, priority: 'low' },
  ]);

  // Command palette commands
  const commands = [
    { label: 'Go to Dashboard', icon: '🏠', action: () => {}, shortcut: '⌘D' },
    { label: 'Add New Field', icon: '🌱', description: 'Register a new farm field', action: () => window.location.href='/fields' },
    { label: 'Log Transaction', icon: '💰', description: 'Record income or expense', action: () => window.location.href='/financial' },
    { label: 'Plan Harvest', icon: '🌾', description: 'Create a harvest plan', action: () => window.location.href='/harvest-plan' },
    { label: 'Drone Operations', icon: '🚁', description: 'View live drone status', action: () => window.location.href='/drone-operations' },
    { label: 'Carbon Credits', icon: '🌍', description: 'Check carbon credit portfolio', action: () => window.location.href='/carbon-credits' },
    { label: 'Market Intelligence', icon: '📈', description: 'View live commodity prices', action: () => window.location.href='/market-intelligence' },
    { label: 'Report Pest', icon: '🐛', description: 'Log a new pest incident', action: () => window.location.href='/pest-disease' },
    { label: 'AI Advisor', icon: '🤖', description: 'Chat with farm AI', action: () => window.location.href='/ai-advisor' },
    { label: 'Sensor Hub', icon: '📡', description: 'View all IoT sensors', action: () => window.location.href='/sensor-hub' },
    { label: 'Analytics', icon: '📊', description: 'View farm performance', action: () => window.location.href='/analytics' },
    { label: 'Settings', icon: '⚙️', description: 'Farm settings & integrations', action: () => window.location.href='/settings' },
  ];

  const loadData = async () => {
    try {
      const [summaryRes] = await Promise.allSettled([dashboardApi.getSummary()]);
      if (summaryRes.status === 'fulfilled') setData(summaryRes.value.data);
      else setData(mockDashboard);
    } catch { setData(mockDashboard); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, []);
  useEffect(() => {
    const handler = (e) => { if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); setCmdOpen(true); } };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const d = data || mockDashboard;
  const chartData = chartPeriod === '6m' ? d.harvestGrowth?.slice(-6) : chartPeriod === '3m' ? d.harvestGrowth?.slice(-3) : d.harvestGrowth;

  const criticalAlerts = useMemo(() => {
    const alerts = [];
    if (d.waterUsage?.some(w => (w.used / w.limit) >= 1)) alerts.push({ type: 'error', msg: `${d.waterUsage.filter(w => w.used/w.limit >= 1).length} field(s) at water limit` });
    if (d.pestAlerts?.some(p => p.severity === 'critical')) alerts.push({ type: 'error', msg: `Critical pest alert on ${d.pestAlerts.find(p => p.severity === 'critical')?.field}` });
    if (d.tasks?.overdue > 0) alerts.push({ type: 'warning', msg: `${d.tasks.overdue} overdue task${d.tasks.overdue > 1 ? 's' : ''} need attention` });
    if (d.financial?.pendingPayments > 0) alerts.push({ type: 'info', msg: `${d.financial.pendingPayments} pending payments — $${d.financial.pendingAmount?.toLocaleString()} total` });
    return alerts;
  }, [d]);

  if (loading) return (
    <div className="p-4 lg:p-6 space-y-5">
      <div className="h-8 w-48 bg-[rgb(var(--c-border))] rounded-xl animate-pulse" />
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">{Array.from({length:6}).map((_,i)=><div key={i} className="h-28 bg-[rgb(var(--c-border))] rounded-2xl animate-pulse" />)}</div>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">{Array.from({length:3}).map((_,i)=><div key={i} className="h-64 bg-[rgb(var(--c-border))] rounded-2xl animate-pulse" />)}</div>
    </div>
  );

  return (
    <div className="p-4 lg:p-6 space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[rgb(var(--c-text))]">Farm Dashboard</h1>
          <p className="text-sm text-[rgb(var(--c-muted))] mt-0.5">
            📅 {d.dateRange?.label} · Last updated: {new Date(d.lastUpdated).toLocaleTimeString()}
            {d.notifications > 0 && <span className="ml-2 text-xs bg-red-500 text-white px-2 py-0.5 rounded-full font-bold">{d.notifications} new</span>}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" icon={<Target className="w-4 h-4" />} onClick={() => setPredOpen(!predOpen)}>AI Predictions</Button>
          <Button variant="secondary" size="sm" icon={<RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />} onClick={handleRefresh}>Refresh</Button>
        </div>
      </div>

      {/* Critical Alerts */}
      {criticalAlerts.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {criticalAlerts.map((a, i) => <AlertBanner key={i} type={a.type} message={a.msg} onDismiss={() => {}} />)}
        </div>
      )}

      {/* AI Insights */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        {(d.insights || []).map(insight => {
          const c = { success:'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800 text-green-700 dark:text-green-400', warning:'bg-amber-50 border-amber-200 dark:bg-amber-900/20 dark:border-amber-800 text-amber-700 dark:text-amber-400', info:'bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800 text-blue-700 dark:text-blue-400', error:'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800 text-red-700 dark:text-red-400' };
          return (
            <div key={insight.id} className={`border rounded-2xl p-3.5 cursor-pointer hover:shadow-md transition-all group ${c[insight.severity]}`}>
              <div className="flex items-start gap-2.5">
                <span className="text-xl shrink-0">{insight.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-extrabold mb-1">{insight.title}</p>
                  <p className="text-[11px] opacity-80 leading-relaxed line-clamp-2">{insight.message}</p>
                  <div className="flex items-center justify-between mt-1.5">
                    <button className="text-[10px] font-bold hover:underline">{insight.action} →</button>
                    {insight.confidence && <span className="text-[9px] opacity-70">{insight.confidence}% confidence</span>}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
        {(d.kpis || []).map((kpi, i) => {
          const icons = [<Layers className="w-5 h-5"/>,<span className="text-lg">🌾</span>,<Droplets className="w-5 h-5"/>,<Bug className="w-5 h-5"/>,<DollarSign className="w-5 h-5"/>,<CheckSquare className="w-5 h-5"/>];
          return (
            <div key={i} onClick={() => setActiveKpi(activeKpi === i ? null : i)} className="cursor-pointer">
              <StatCard label={kpi.label} value={kpi.value} unit={kpi.unit} change={kpi.change} changeType={kpi.changeType} color={kpi.color} icon={icons[i]} sparkline={kpi.sparkline} subtitle={kpi.subtitle} />
            </div>
          );
        })}
      </div>

      {/* Predictions Panel */}
      {predOpen && (
        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 border border-indigo-200 dark:border-indigo-700 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-extrabold text-indigo-800 dark:text-indigo-300 flex items-center gap-2"><Zap className="w-4 h-4" />AI Predictions & Recommendations</h3>
            <Badge color="purple">v5 Feature</Badge>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {[
              { icon:'🌾', title:'Next Harvest', items: [{ text:'Field X Rice: 560 kg predicted', sub:'In 12 days · 88% confidence' }, { text:'Field Z Cabbage: 380 kg predicted', sub:'In 5 days · 91% confidence' }] },
              { icon:'🐛', title:'Pest Risk Forecast', items: [{ text:'Field M: High aphid risk', sub:'74% probability — spray recommended' }, { text:'Field K: Medium risk next 7 days', sub:'55% probability — monitor closely' }] },
              { icon:'💧', title:'Irrigation Forecast', items: [{ text:'Field K: Irrigate in 18 hours', sub:'~840L required · auto-schedule?' }, { text:'Field X: Skip Wednesday', sub:'Rain expected · save ~1,200L' }] },
            ].map(cat => (
              <div key={cat.title} className="bg-white/60 dark:bg-white/5 rounded-xl p-4">
                <p className="font-bold text-sm text-[rgb(var(--c-text))] mb-2.5">{cat.icon} {cat.title}</p>
                {cat.items.map((it, ii) => (
                  <div key={ii} className="mb-2 last:mb-0 pl-3 border-l-2 border-indigo-300 dark:border-indigo-600">
                    <p className="text-xs font-semibold text-[rgb(var(--c-text))]">{it.text}</p>
                    <p className="text-[10px] text-[rgb(var(--c-muted))]">{it.sub}</p>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Grid: Fields + Right Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-[rgb(var(--c-text))]">Field Overview</h2>
            <a href="/field" className="text-xs text-green-600 font-semibold hover:underline flex items-center gap-1">View all <ChevronRight className="w-3 h-3" /></a>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
            {(d.fields || []).map(field => <FieldHeatmap key={field.code} field={field} dark={dark} onClick={() => {}} />)}
          </div>
        </div>

        <div className="space-y-4">
          {/* Weather */}
          <div className="bg-gradient-to-br from-sky-500 via-blue-600 to-indigo-700 rounded-2xl p-4 text-white shadow-md relative overflow-hidden">
            <div className="absolute inset-0 opacity-10">{[...Array(4)].map((_, i) => <div key={i} className="absolute rounded-full bg-white" style={{ width:`${40+i*25}px`,height:`${40+i*25}px`,top:`${(i*37)%80}%`,left:`${(i*61)%80}%` }} />)}</div>
            <div className="relative">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-xs opacity-75 font-medium">Today's Weather</p>
                  <p className="text-3xl font-extrabold leading-none">{d.weather?.today?.temp}°C</p>
                  <p className="text-xs opacity-80 mt-0.5">{d.weather?.today?.condition}</p>
                </div>
                <span className="text-5xl">{d.weather?.today?.icon}</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5 text-center text-xs mb-3">
                {[['💧', `${d.weather?.today?.humidity}%`, 'Humidity'], ['💨', `${d.weather?.today?.wind}km/h`, 'Wind'], ['☀️', `UV ${d.weather?.today?.uvIndex}`, 'UV'], ['🌡', `${d.weather?.today?.feelsLike}°`, 'Feels']].map(([icon, val, label]) => (
                  <div key={label} className="bg-white/15 rounded-xl py-2"><p>{icon}</p><p className="font-bold text-[10px] mt-0.5">{val}</p><p className="opacity-60 text-[9px]">{label}</p></div>
                ))}
              </div>
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {(d.weather?.forecast || []).map((day, i) => (
                  <div key={i} className="bg-white/15 rounded-xl px-2 py-2 text-center shrink-0 flex-1">
                    <p className="text-[9px] opacity-70 font-semibold">{day.day}</p>
                    <p className="text-lg">{day.icon}</p>
                    <p className="text-[10px] font-bold">{day.high}°/{day.low}°</p>
                    {day.rain > 0 && <p className="text-[9px] opacity-70">💧{day.rain}%</p>}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Harvest by Crop */}
          <DataCard title="Harvest by Crop" action="View all →" onAction={() => window.location.href = '/harvest-plan'} headerRight={<span className="text-xs text-[rgb(var(--c-muted))]">{d.totalHarvest?.totalKg?.toLocaleString()} Kg</span>}>
            <div className="space-y-3">
              {(d.harvestCategories || []).slice(0, 5).map(crop => (
                <div key={crop.name}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="flex items-center gap-1.5 font-semibold text-[rgb(var(--c-text))]"><span>{crop.icon}</span>{crop.name}</span>
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold flex items-center gap-0.5 ${crop.change >= 0 ? 'text-green-500' : 'text-red-400'}`}>
                        {crop.change >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}{Math.abs(crop.change)}%
                      </span>
                      <span className="font-bold text-[rgb(var(--c-text))]">{crop.weight.toLocaleString()} Kg</span>
                    </div>
                  </div>
                  <ProgressBar value={crop.weight} max={d.totalHarvest?.totalKg || 1} color="green" height="h-1.5" />
                </div>
              ))}
            </div>
          </DataCard>

          {/* Live Sensors */}
          <DataCard title="Live Sensors" headerRight={<div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />}>
            <div className="space-y-2">
              {(d.sensorData || []).map(s => (
                <div key={s.sensor} className="flex items-center justify-between py-2 border-b border-[rgb(var(--c-border))] last:border-0">
                  <div>
                    <p className="text-xs font-bold text-[rgb(var(--c-text))]">{s.field} · {s.type.replace('_', ' ')}</p>
                    <p className="text-[10px] text-[rgb(var(--c-muted))]">{s.sensor} · 🔋{s.battery}%</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-extrabold text-[rgb(var(--c-text))]">{s.value}{s.unit}</p>
                    <Badge color={s.status === 'ok' ? 'green' : s.status === 'low' ? 'amber' : 'red'} size="xs">{s.status}</Badge>
                  </div>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      </div>

      {/* Chart Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-[rgb(var(--c-text))]">Harvest Performance vs Target</h3>
              <p className="text-xs text-[rgb(var(--c-muted))]">Actual vs Target vs Last Year (Kg)</p>
            </div>
            <div className="flex gap-1 bg-[rgb(var(--c-bg))] p-1 rounded-xl border border-[rgb(var(--c-border))]">
              {['3m','6m','12m'].map(p => <button key={p} onClick={() => setChartPeriod(p)} className={`px-2.5 py-1 rounded-lg text-xs font-bold transition ${chartPeriod === p ? 'bg-[rgb(var(--c-surface))] shadow-sm text-[rgb(var(--c-text))]' : 'text-[rgb(var(--c-muted))]'}`}>{p}</button>)}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <ComposedChart data={chartData} barSize={10} barGap={2}>
              <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} width={35} />
              <Tooltip content={<CT />} />
              <Legend iconSize={8} wrapperStyle={{ fontSize: 10 }} />
              <Bar dataKey="lastYear" name="Last Year" fill="#d1d5db" radius={[4,4,0,0]} />
              <Bar dataKey="target" name="Target" fill="#86efac" radius={[4,4,0,0]} />
              <Bar dataKey="value" name="Actual" fill="#16a34a" radius={[4,4,0,0]} />
              <Line type="monotone" dataKey="revenue" name="Revenue ($)" stroke="#f97316" strokeWidth={2} dot={false} yAxisId="right" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
        <div className="space-y-4">
          {/* Donut */}
          <DataCard title="Harvest Distribution">
            <div className="flex items-center gap-3">
              <PieChart width={90} height={90}>
                <Pie data={d.totalHarvest?.breakdown || []} cx={40} cy={40} innerRadius={28} outerRadius={42} dataKey="percentage" paddingAngle={3} strokeWidth={0}>
                  {(d.totalHarvest?.breakdown || []).map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
              </PieChart>
              <div className="flex-1 space-y-1.5">
                {(d.totalHarvest?.breakdown || []).map(item => (
                  <div key={item.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} /><span className="text-[rgb(var(--c-text))]">{item.name}</span></div>
                    <span className="font-bold text-[rgb(var(--c-muted))]">{item.percentage}%</span>
                  </div>
                ))}
              </div>
            </div>
          </DataCard>
          {/* Seed Stock */}
          <DataCard title="Seed Stock">
            <div className="space-y-2.5">
              {(d.seedsStock || []).map(seed => (
                <div key={seed.name}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold text-[rgb(var(--c-text))]">{seed.name}</span>
                    <div className="flex items-center gap-1.5">
                      {seed.status === 'critical' && <Badge color="red" size="xs">CRITICAL</Badge>}
                      {seed.status === 'low' && <Badge color="amber" size="xs">LOW</Badge>}
                      <span className="text-[rgb(var(--c-muted))]">{seed.count}/{seed.max}</span>
                    </div>
                  </div>
                  <ProgressBar value={seed.count} max={seed.max} color={seed.status === 'critical' ? 'red' : seed.status === 'low' ? 'amber' : 'green'} height="h-1.5" />
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      </div>

      {/* v8 Intelligence Row */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* AI Advisor Quick Panel */}
        <DataCard title="🤖 AI Advisor" headerRight={<a href="/ai-advisor" className="text-xs text-green-600 font-semibold hover:underline">Open →</a>}>
          <div className="space-y-2.5">
            {(d.insights || []).slice(0, 3).map(ins => (
              <div key={ins.id} className={`p-2.5 rounded-xl border text-xs ${ins.severity === 'error' ? 'border-red-200 bg-red-50 dark:bg-red-900/10' : ins.severity === 'warning' ? 'border-amber-200 bg-amber-50 dark:bg-amber-900/10' : 'border-green-200 bg-green-50 dark:bg-green-900/10'}`}>
                <p className="font-extrabold text-[rgb(var(--c-text))] flex items-center gap-1.5">{ins.icon} {ins.title}</p>
                <p className="text-[rgb(var(--c-muted))] mt-0.5 line-clamp-2">{ins.message}</p>
                <div className="flex items-center justify-between mt-1.5">
                  <span className="text-[9px] text-[rgb(var(--c-muted))]">🎯 {ins.confidence}% confidence</span>
                  <a href="/ai-advisor" className="text-[9px] font-bold text-green-600 hover:underline">{ins.action} →</a>
                </div>
              </div>
            ))}
          </div>
        </DataCard>

        {/* Forecasting Summary */}
        <DataCard title="📈 Forecasts" headerRight={<a href="/forecasting" className="text-xs text-green-600 font-semibold hover:underline">Details →</a>}>
          <div className="space-y-3">
            {[
              { label: 'Rice Yield', value: '4.6 t/ha', trend: '+8%', up: true },
              { label: 'Revenue (month)', value: '$14.2K', trend: '+12%', up: true },
              { label: 'Tomato Price', value: '₦400/bag', trend: '+25%', up: true },
              { label: 'Pest Risk', value: 'Medium', trend: 'Elevated', up: false },
            ].map(f => (
              <div key={f.label} className="flex items-center justify-between text-xs">
                <span className="text-[rgb(var(--c-muted))]">{f.label}</span>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-[rgb(var(--c-text))]">{f.value}</span>
                  <span className={`text-[9px] font-bold ${f.up ? 'text-green-600' : 'text-amber-600'}`}>{f.up ? '↑' : '→'} {f.trend}</span>
                </div>
              </div>
            ))}
          </div>
          <a href="/forecasting" className="mt-3 block text-center text-xs font-bold text-green-600 bg-green-50 dark:bg-green-900/20 py-2 rounded-xl hover:bg-green-100 transition">Run Yield Model →</a>
        </DataCard>

        {/* Lab Results Quick Panel */}
        <DataCard title="🧪 Lab Results" headerRight={<a href="/lab-results" className="text-xs text-green-600 font-semibold hover:underline">All →</a>}>
          <div className="space-y-2">
            {[
              { field: 'Field X', type: 'Soil NPK', status: 'completed', issue: null },
              { field: 'Field M', type: 'Soil NPK', status: 'action_needed', issue: 'Low N & pH 5.4' },
              { field: 'Field E', type: 'Micronutrients', status: 'in_lab', issue: null },
            ].map(l => (
              <div key={l.field} className={`flex items-center justify-between p-2.5 rounded-xl text-xs ${l.status === 'action_needed' ? 'bg-red-50 dark:bg-red-900/10 border border-red-200' : 'bg-[rgb(var(--c-bg))]'}`}>
                <div>
                  <p className="font-bold text-[rgb(var(--c-text))]">{l.field} — {l.type}</p>
                  {l.issue && <p className="text-[9px] text-red-600 font-bold">⚠ {l.issue}</p>}
                </div>
                <Badge color={l.status === 'completed' ? 'green' : l.status === 'action_needed' ? 'red' : 'blue'} dot size="xs">{l.status.replace('_', ' ')}</Badge>
              </div>
            ))}
          </div>
          <a href="/lab-results" className="mt-3 block text-center text-xs font-bold text-purple-600 bg-purple-50 dark:bg-purple-900/20 py-2 rounded-xl hover:bg-purple-100 transition">Log New Test →</a>
        </DataCard>

        {/* Farm Map Quick Overview */}
        <DataCard title="🗺️ Farm Map" headerRight={<a href="/farm-map" className="text-xs text-green-600 font-semibold hover:underline">Open →</a>}>
          <div className="grid grid-cols-2 gap-2 mb-3">
            {[['Active Fields', '6', 'text-green-600'],['Total Area', '23.7 ha','text-blue-600'],['Avg Health', '82%', 'text-teal-600'],['Alerts', '2', 'text-red-500']].map(([l,v,c]) => (
              <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-2.5 text-center">
                <p className={`text-lg font-extrabold ${c}`}>{v}</p>
                <p className="text-[9px] text-[rgb(var(--c-muted))]">{l}</p>
              </div>
            ))}
          </div>
          <div className="space-y-1.5">
            {d.fields?.slice(0, 4).map(f => (
              <div key={f.name} className="flex items-center gap-2 text-[10px]">
                <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: f.healthScore >= 80 ? '#22c55e' : f.healthScore >= 60 ? '#f59e0b' : '#ef4444' }} />
                <span className="flex-1 font-semibold text-[rgb(var(--c-text))]">{f.name}</span>
                <span className="text-[rgb(var(--c-muted))]">{f.currentCrop || 'Fallow'}</span>
                <span className={f.healthScore >= 80 ? 'text-green-600' : 'text-amber-600'}>{f.healthScore}%</span>
              </div>
            ))}
          </div>
        </DataCard>
      </div>

      {/* v8 Sensor Live + Supply Chain + Compliance mini-panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <DataCard title="📡 Live Sensor Readings" headerRight={<a href="/sensor-hub" className="text-xs text-green-600 font-semibold hover:underline">Sensor Hub →</a>}>
          <div className="space-y-2.5">
            {(d.sensorData || []).map(s => (
              <div key={s.sensor} className="flex items-center gap-3 p-2.5 bg-[rgb(var(--c-bg))] rounded-xl">
                <span className="text-xl">{s.type === 'soil_moisture' ? '💧' : s.type === 'soil_temp' ? '🌡️' : s.type === 'ph' ? '🧪' : '📡'}</span>
                <div className="flex-1">
                  <p className="text-xs font-extrabold text-[rgb(var(--c-text))]">{s.sensor}</p>
                  <p className="text-[9px] text-[rgb(var(--c-muted))]">{s.field} · 🔋{s.battery}%</p>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-extrabold ${s.status === 'ok' ? 'text-green-600' : 'text-amber-600'}`}>{s.value}{s.unit}</p>
                  <Badge color={s.status === 'ok' ? 'green' : 'amber'} dot size="xs">{s.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        </DataCard>

        <DataCard title="🚚 Supply Chain Status" headerRight={<a href="/supply-chain" className="text-xs text-green-600 font-semibold hover:underline">View →</a>}>
          <div className="space-y-3">
            {[
              { id: 'PO-023', supplier: 'Yara Nigeria', items: 'NPK Fertilizer 2t', status: 'in_transit', total: '$1,800', eta: '2 days' },
              { id: 'PO-024', supplier: 'AgroChemicals Ltd', items: 'Imidacloprid 5L', status: 'confirmed', total: '$340', eta: '4 days' },
              { id: 'PO-025', supplier: 'SeedCo Nigeria', items: 'Hybrid Rice 50kg', status: 'pending', total: '$620', eta: 'Awaiting' },
            ].map(po => (
              <div key={po.id} className="flex items-start gap-2.5 py-2 border-b border-[rgb(var(--c-border))] last:border-0">
                <span className="text-sm">🚚</span>
                <div className="flex-1">
                  <p className="text-xs font-bold text-[rgb(var(--c-text))]">{po.id} · {po.supplier}</p>
                  <p className="text-[9px] text-[rgb(var(--c-muted))]">{po.items}</p>
                  <p className="text-[9px] text-[rgb(var(--c-muted))]">ETA: {po.eta}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-extrabold text-green-600">{po.total}</p>
                  <Badge color={po.status === 'in_transit' ? 'blue' : po.status === 'confirmed' ? 'green' : 'gray'} size="xs">{po.status.replace('_',' ')}</Badge>
                </div>
              </div>
            ))}
          </div>
        </DataCard>

        <DataCard title="🛡️ Compliance Status" headerRight={<a href="/compliance" className="text-xs text-green-600 font-semibold hover:underline">View →</a>}>
          <div className="space-y-2.5 mb-3">
            {[
              { cert: 'Pesticide Applicator License', expiry: '2024-03-15', daysLeft: 156, ok: true },
              { cert: 'NAFDAC Agrochem Permit', expiry: '2023-11-20', daysLeft: 22, ok: false },
              { cert: 'ISO 22000 Food Safety', expiry: '2024-06-01', daysLeft: 234, ok: true },
            ].map(c => (
              <div key={c.cert} className={`p-2.5 rounded-xl border text-xs ${c.ok ? 'border-green-200 bg-green-50 dark:bg-green-900/10' : 'border-red-200 bg-red-50 dark:bg-red-900/10'}`}>
                <p className="font-bold text-[rgb(var(--c-text))] truncate">{c.cert}</p>
                <div className="flex justify-between mt-0.5">
                  <span className="text-[9px] text-[rgb(var(--c-muted))]">Expires {c.expiry}</span>
                  <span className={`text-[9px] font-extrabold ${c.ok ? 'text-green-600' : 'text-red-600'}`}>{c.ok ? `${c.daysLeft}d left ✓` : `⚠ ${c.daysLeft}d — RENEW`}</span>
                </div>
              </div>
            ))}
          </div>
          <a href="/compliance" className="block text-center text-xs font-bold text-teal-600 bg-teal-50 dark:bg-teal-900/20 py-2 rounded-xl hover:bg-teal-100 transition">View Compliance Dashboard →</a>
        </DataCard>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
        {/* Water */}
        <DataCard title="Water Usage" headerRight={<Droplets className="w-4 h-4 text-blue-500" />}>
          <div className="space-y-3">
            {(d.waterUsage || []).map(w => {
              const pct = Math.round((w.used / w.limit) * 100);
              return (
                <div key={w.field}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-semibold text-[rgb(var(--c-text))]">{w.field}</span>
                    <span className={`font-bold ${pct >= 100 ? 'text-red-500' : pct >= 80 ? 'text-orange-500' : 'text-blue-500'}`}>{w.used.toLocaleString()}L</span>
                  </div>
                  <ProgressBar value={w.used} max={w.limit} color={pct >= 100 ? 'red' : pct >= 80 ? 'orange' : 'blue'} height="h-1.5" />
                  <div className="flex justify-between text-[9px] text-[rgb(var(--c-muted))] mt-0.5">
                    <span>{pct}% used</span><span>{w.trend}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </DataCard>

        {/* Pest + Tasks */}
        <div className="space-y-4">
          <DataCard title="Active Pest Alerts" headerRight={<Bug className="w-4 h-4 text-red-500" />}>
            <div className="space-y-2">
              {(d.pestAlerts || []).map(p => {
                const c = { low:'bg-gray-50 border-gray-200 dark:bg-gray-800/30 dark:border-gray-700', medium:'bg-amber-50 border-amber-200 dark:bg-amber-900/20 dark:border-amber-800', high:'bg-orange-50 border-orange-200 dark:bg-orange-900/20 dark:border-orange-800', critical:'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800' };
                return (
                  <div key={p.id} className={`flex items-center gap-3 p-2.5 rounded-xl border ${c[p.severity]}`}>
                    <span className="text-lg shrink-0">🐛</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-[rgb(var(--c-text))]">{p.pest}</p>
                      <p className="text-[10px] text-[rgb(var(--c-muted))]">{p.field} · {p.daysAgo === 0 ? 'Today' : `${p.daysAgo}d ago`}</p>
                    </div>
                    <Badge color={p.severity === 'critical' ? 'red' : p.severity === 'high' ? 'orange' : p.severity === 'medium' ? 'amber' : 'gray'} size="xs">{p.severity}</Badge>
                  </div>
                );
              })}
            </div>
          </DataCard>

          <DataCard title="Tasks Overview" headerRight={<a href="/tasks" className="text-xs text-green-600 font-semibold hover:underline">Board →</a>}>
            <div className="grid grid-cols-3 gap-2 mb-3">
              {[['Total', d.tasks?.total, 'text-[rgb(var(--c-text))]'],['Overdue', d.tasks?.overdue, 'text-red-500'],['Today', d.tasks?.dueToday, 'text-amber-500']].map(([l,v,c]) => (
                <div key={l} className="text-center bg-[rgb(var(--c-bg))] rounded-xl p-2">
                  <p className={`text-xl font-extrabold ${c}`}>{v}</p>
                  <p className="text-[9px] text-[rgb(var(--c-muted))]">{l}</p>
                </div>
              ))}
            </div>
            {d.tasks?.recent?.slice(0, 3).map(task => (
              <div key={task.id} className="flex items-center gap-2.5 py-2 border-b border-[rgb(var(--c-border))] last:border-0">
                <span className="text-sm">📋</span>
                <p className="text-xs font-semibold text-[rgb(var(--c-text))] flex-1 truncate">{task.title}</p>
                <Badge color={task.priority === 'urgent' ? 'red' : task.priority === 'high' ? 'orange' : 'blue'} size="xs">{task.priority}</Badge>
              </div>
            ))}
          </DataCard>
        </div>

        {/* Financial */}
        <DataCard title="Financial Snapshot" headerRight={<a href="/financial" className="text-xs text-green-600 font-semibold hover:underline">Details →</a>}>
          <div className="grid grid-cols-2 gap-2 mb-3">
            {[['Revenue', `$${(d.financial?.monthIncome||0).toLocaleString()}`, 'text-green-600'], ['Expenses', `$${(d.financial?.monthExpense||0).toLocaleString()}`, 'text-red-500'], ['Net Profit', `$${(d.financial?.netProfit||0).toLocaleString()}`, 'text-blue-600'], ['Margin', `${d.financial?.profitMargin}%`, 'text-purple-600']].map(([l,v,c]) => (
              <div key={l} className="bg-[rgb(var(--c-bg))] rounded-xl p-2.5 text-center">
                <p className={`text-base font-extrabold ${c}`}>{v}</p>
                <p className="text-[10px] text-[rgb(var(--c-muted))]">{l}</p>
              </div>
            ))}
          </div>
          <div className="h-px bg-[rgb(var(--c-border))] mb-3" />
          <ResponsiveContainer width="100%" height={80}>
            <AreaChart data={d.harvestGrowth?.slice(-6) || []}>
              <Area type="monotone" dataKey="value" stroke="#22c55e" fill="#dcfce7" strokeWidth={2} dot={false} />
              <Tooltip content={<CT />} />
            </AreaChart>
          </ResponsiveContainer>
          {d.financial?.pendingPayments > 0 && <div className="mt-3 text-xs text-amber-600 bg-amber-50 dark:bg-amber-900/20 rounded-xl px-3 py-2 font-semibold">⚠ {d.financial.pendingPayments} pending · ${d.financial.pendingAmount?.toLocaleString()}</div>}
        </DataCard>

        {/* Activity Feed */}
        <DataCard title="Recent Activity" action="See all" onAction={() => window.location.href = '/audit'}>
          <div className="space-y-0">
            {(d.recentActivity || []).slice(0, 6).map(a => {
              const iconMap = { wheat:'🌾', bug:'🐛', droplets:'💧', user:'👤', wrench:'🔧', dollar:'💰', leaf:'🌿', box:'📦' };
              const colorMap = { orange:'bg-orange-100 text-orange-600', red:'bg-red-100 text-red-600', blue:'bg-blue-100 text-blue-600', green:'bg-green-100 text-green-600', purple:'bg-purple-100 text-purple-600', teal:'bg-teal-100 text-teal-600' };
              return (
                <div key={a.id} className="flex items-start gap-3 py-2.5 border-b border-[rgb(var(--c-border))] last:border-0">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm shrink-0 ${colorMap[a.color] || 'bg-gray-100 text-gray-600'}`}>{iconMap[a.icon] || '🔔'}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-[rgb(var(--c-text))] line-clamp-2 leading-relaxed">{a.message}</p>
                    <p className="text-[10px] text-[rgb(var(--c-muted))] mt-0.5">{a.time}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </DataCard>
      </div>

      {/* v12 Horizon Pro Intelligence Command Center */}
      <div className="mt-2">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"/>
            <span className="text-xs font-extrabold text-emerald-600 uppercase tracking-widest">v11 · Horizon Intelligence</span>
            <div className="flex-1 h-px bg-gradient-to-r from-emerald-200 to-transparent"/>
          </div>
          <button onClick={() => setCmdOpen(true)} className="flex items-center gap-2 text-[10px] text-[rgb(var(--c-muted))] hover:text-[rgb(var(--c-text))] border border-[rgb(var(--c-border))] rounded-lg px-3 py-1.5 transition hover:border-green-300">
            <Command className="w-3 h-3" /> Command Palette <kbd className="bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] px-1 rounded font-mono">⌘K</kbd>
          </button>
        </div>

        {/* 5 module cards with live data */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 mb-4">
          {[
            { label:'Drone Ops', value:'1 In Flight', sub:'Field M · ETA 14 min', icon:'🚁', href:'/drone-operations', color:'green', badge:'LIVE', batteryPct:62 },
            { label:'Market Intel', value:'Rice ↑ 9.1%', sub:'AI: SELL signal active', icon:'📈', href:'/market-intelligence', color:'blue', badge:'SIGNAL', alert:true },
            { label:'Carbon Credits', value:'2.1 tCO₂e', sub:'$37.80 · 3 buyers active', icon:'🌍', href:'/carbon-credits', color:'teal', badge:'MARKET' },
            { label:'Traceability', value:'3 Batches', sub:'2 active · 1 blockchain', icon:'📦', href:'/traceability', color:'purple', badge:'VERIFIED' },
            { label:'Farm Finance', value:'$14,460', sub:'2 payments due 7d', icon:'💰', href:'/financing', color:'amber', badge:'ALERT', alert:true },
          ].map(item => {
            const colorMap = { green:'border-green-200 bg-green-50 dark:bg-green-900/10 text-green-700', blue:'border-blue-200 bg-blue-50 dark:bg-blue-900/10 text-blue-700', teal:'border-teal-200 bg-teal-50 dark:bg-teal-900/10 text-teal-700', purple:'border-purple-200 bg-purple-50 dark:bg-purple-900/10 text-purple-700', amber:'border-amber-200 bg-amber-50 dark:bg-amber-900/10 text-amber-700' };
            const badgeColorMap = { green:'green', blue:'blue', teal:'teal', purple:'purple', amber:'amber' };
            return (
              <a key={item.label} href={item.href} className={`flex flex-col gap-2 p-3.5 rounded-2xl border ${colorMap[item.color]} hover:shadow-md transition group relative`}>
                {item.alert && <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-red-500 animate-pulse" />}
                <div className="flex items-center justify-between">
                  <span className="text-xl">{item.icon}</span>
                  <Badge color={badgeColorMap[item.color]} size="xs">{item.badge}</Badge>
                </div>
                <div>
                  <p className="font-extrabold text-sm text-[rgb(var(--c-text))] group-hover:underline">{item.value}</p>
                  <p className="text-[10px] text-[rgb(var(--c-muted))] truncate mt-0.5">{item.sub}</p>
                </div>
                <p className="text-[10px] font-bold">{item.label} →</p>
              </a>
            );
          })}
        </div>

        {/* Bottom widgets row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Today's Checklist */}
          <ChecklistWidget title="📋 Today's Farm Checklist" items={checklistItems} onToggle={(i) => setChecklistItems(p => p.map((item, idx) => idx === i ? { ...item, done: !item.done } : item))} />

          {/* Financial Snapshot */}
          <FinancialSummaryWidget income={d.financial?.monthIncome || 8500} expense={d.financial?.monthExpense || 3100} currency="$" />

          {/* Live Sensor Strip */}
          <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-4">
            <div className="flex justify-between items-center mb-3">
              <p className="text-xs font-bold text-[rgb(var(--c-text))]">📡 Live Sensor Status</p>
              <LiveBadge label="Real-time" color="green" />
            </div>
            <div className="space-y-2">
              {(d.sensorData || []).map(s => (
                <div key={s.sensor} className="flex items-center gap-2 text-xs">
                  <div className={`w-2 h-2 rounded-full shrink-0 ${s.status === 'ok' ? 'bg-green-500' : s.status === 'low' ? 'bg-amber-500' : 'bg-red-500'}`} />
                  <span className="text-[rgb(var(--c-muted))] w-16 truncate">{s.field}</span>
                  <span className="font-bold text-[rgb(var(--c-text))]">{s.value}{s.unit}</span>
                  <span className="text-[rgb(var(--c-muted))] text-[9px] capitalize ml-auto">{s.type?.replace('_',' ')}</span>
                  <div className="flex items-center gap-0.5 text-[9px] text-[rgb(var(--c-muted))]">
                    <BatteryMedium className="w-3 h-3" />{s.battery}%
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* v11 MERIDIAN — Live Intelligence Panel */}
      <div className="mt-4 space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"/>
          <span className="text-xs font-extrabold text-indigo-600 uppercase tracking-widest">v12 Horizon — Intelligence Layer</span>
          <div className="h-px flex-1 bg-gradient-to-r from-indigo-200 to-transparent"/>
        </div>

        {/* Crop Market Ticker */}
        <StockTicker items={[
          { name:'Rice (50kg bag)', price:'₦24,500', change:9.1 },
          { name:'Maize (50kg)', price:'₦18,200', change:-2.3 },
          { name:'Cassava (1 tonne)', price:'₦85,000', change:4.7 },
          { name:'Tomato (crate)', price:'₦8,400', change:12.1 },
          { name:'Palm Oil (25L)', price:'₦32,000', change:-1.8 },
          { name:'Soya Beans (50kg)', price:'₦21,000', change:6.4 },
          { name:'Chilli (kg)', price:'₦1,200', change:3.2 },
        ]}/>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Farm Live Feed */}
          <div className="lg:col-span-2">
            <LiveFeed title="🌾 Farm Activity Feed — Live" maxHeight={280} items={[
              { type:'success', message:'Field X rice yield confirmed: 5.2 t/ha — above forecast', detail:'AI prediction was 4.8 t/ha · +8.3% accuracy gap', time:'2 min ago' },
              { type:'alert', message:'Sensor SM-FM-01 soil moisture critically low: 24%', detail:'Field M Potato crop at drought stress threshold', time:'8 min ago' },
              { type:'weather', message:'Rainfall alert: 42mm expected Tuesday — Field K spray window closing', detail:'Reschedule pesticide application to Thursday', time:'15 min ago' },
              { type:'financial', message:'Invoice #INV-2411 paid: $2,840 from FoodMart Superstores', detail:'Outstanding balance cleared. 0 overdue invoices', time:'32 min ago' },
              { type:'pest', message:'Armyworm scouting completed — Field K clean', detail:'No new infestations. Last incident: 18 days ago', time:'1h ago' },
              { type:'sensor', message:'Solar panel sensor array back online — Field Z', detail:'4 sensors reconnected after power interruption', time:'1h 20m ago' },
              { type:'info', message:'Carbon credit verification submitted to Verra registry', detail:'2.1 tCO₂e · Estimated approval: 3–5 business days', time:'2h ago' },
              { type:'success', message:'Drone Mission OP-2411 completed: Field M survey done', detail:'Coverage: 3.1 ha · 142 images · NDVI map generated', time:'3h ago' },
            ]}/>
          </div>

          {/* Farm Health Dual Ring + Sustainability Score */}
          <div className="space-y-4">
            <DataCard title="🌱 Farm Health Scorecard">
              <div className="flex flex-col items-center gap-3">
                <DualRingGauge
                  inner={{ value: 84, label: 'Crop Health', color: '#22c55e' }}
                  outer={{ value: 71, label: 'Soil Health', color: '#3b82f6' }}
                  size={130}
                />
                <div className="w-full space-y-1.5">
                  {[
                    { label:'Water Efficiency', value:82, color:'bg-teal-500' },
                    { label:'Pest Control', value:91, color:'bg-purple-500' },
                    { label:'Carbon Score', value:68, color:'bg-green-500' },
                    { label:'Labour Productivity', value:79, color:'bg-blue-500' },
                  ].map(m => (
                    <div key={m.label}>
                      <div className="flex justify-between text-[9px] mb-0.5">
                        <span className="text-[rgb(var(--c-muted))]">{m.label}</span>
                        <span className="font-bold">{m.value}%</span>
                      </div>
                      <div className="h-1.5 bg-[rgb(var(--c-border))] rounded-full overflow-hidden">
                        <div className={`h-full ${m.color} rounded-full`} style={{ width: `${m.value}%` }}/>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </DataCard>

            <DataCard title="🎯 Today's Priority Actions">
              <div className="space-y-2">
                {[
                  { priority:'🔴', label:'Irrigate Field M immediately', detail:'Moisture: 24% — critical', action:'Schedule' },
                  { priority:'🟠', label:'Apply NPK — Field E', detail:'Nitrogen deficiency confirmed', action:'Plan' },
                  { priority:'🟡', label:'Service John Deere S780', detail:'12 days overdue', action:'Book' },
                  { priority:'🟢', label:'Harvest Field Z cabbage', detail:'Ready: 5 days window', action:'Plan' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-2.5 p-2 bg-[rgb(var(--c-bg))] rounded-xl">
                    <span className="text-base shrink-0">{item.priority}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-bold text-[rgb(var(--c-text))] truncate">{item.label}</p>
                      <p className="text-[9px] text-[rgb(var(--c-muted))]">{item.detail}</p>
                    </div>
                    <button className="text-[9px] font-bold text-green-600 hover:underline shrink-0">{item.action}</button>
                  </div>
                ))}
              </div>
            </DataCard>
          </div>
        </div>
      </div>

      {/* Command Palette */}
      <CommandPalette isOpen={cmdOpen} onClose={() => setCmdOpen(false)} commands={commands} />
      {tab === 'command_center' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🎮 Farm Command Center" message="One-screen operational control — trigger actions, monitor live status, and respond to alerts without leaving the dashboard." dismissible/>

          {/* Quick Actions Grid */}
          <div>
            <h3 className="font-extrabold text-sm mb-3">⚡ Quick Actions</h3>
            <div className="grid grid-cols-3 lg:grid-cols-6 gap-3">
              <QuickAction icon="💧" label="Start Irrigation" sublabel="Field X, Zone 1" color="blue" onClick={() => toast.success('Irrigation started — Field X Zone 1')}/>
              <QuickAction icon="🚁" label="Launch Drone" sublabel="Morning scout" color="teal" onClick={() => toast.success('DJI T40 mission queued')}/>
              <QuickAction icon="💊" label="Create Spray Order" sublabel="Select field" color="amber" onClick={() => toast.success('Spray order form opened')}/>
              <QuickAction icon="📋" label="Log Activity" sublabel="Add farm event" color="green" onClick={() => toast.success('Activity log opened')}/>
              <QuickAction icon="📸" label="Scout Report" sublabel="Field observation" color="green" onClick={() => toast.success('Scout report form opened')}/>
              <QuickAction icon="💰" label="Record Sale" sublabel="Sell produce" color="blue" onClick={() => toast.success('Sale entry opened')}/>
            </div>
          </div>

          {/* Live System Status */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <DataCard title="📡 Live System Status" className="lg:col-span-1">
              <div className="space-y-2">
                {[
                  {sys:'LoRa Sensor Network', status:'online', detail:'12/12 nodes online', color:'green'},
                  {sys:'Irrigation Controller', status:'active', detail:'Field X Zone 1+3 running', color:'blue'},
                  {sys:'DJI T40 Drone', status:'charging', detail:'Battery 62% — ready', color:'teal'},
                  {sys:'Weather Station', status:'online', detail:'Last reading: 2 min ago', color:'green'},
                  {sys:'IP Cameras (4)', status:'recording', detail:'All feeds live', color:'green'},
                  {sys:'Cloud Sync', status:'online', detail:'Last sync: 47s ago', color:'green'},
                  {sys:'WhatsApp Alerts', status:'active', detail:'Daily digest sent 07:00', color:'green'},
                  {sys:'NAFDAC Portal', status:'connected', detail:'Compliance data synced', color:'teal'},
                ].map(s => (
                  <div key={s.sys} className="flex items-center justify-between py-2 border-b border-[rgb(var(--c-border))] last:border-0">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${s.color === 'green' ? 'bg-green-500 animate-pulse' : s.color === 'blue' ? 'bg-blue-500 animate-pulse' : 'bg-teal-500'}`}/>
                      <p className="text-xs font-semibold">{s.sys}</p>
                    </div>
                    <p className="text-[9px] text-[rgb(var(--c-muted))]">{s.detail}</p>
                  </div>
                ))}
              </div>
            </DataCard>

            {/* Today's Schedule */}
            <DataCard title="📅 Today's Schedule — Oct 15, 2023" className="lg:col-span-2">
              <div className="space-y-2">
                {[
                  {time:'06:00',done:true,task:'Daily sensor readings collected + weather check',type:'system',field:'All'},
                  {time:'07:00',done:true,task:'WhatsApp farm briefing sent to manager & owner',type:'system',field:'System'},
                  {time:'08:30',done:true,task:'Harvest crew briefing — Rice Field X final cut',type:'harvest',field:'Field X'},
                  {time:'09:00',done:false,task:'🚨 SPRAY Field M — Aphid threshold exceeded. Imidacloprid + Emamectin mix',type:'spray',field:'Field M',urgent:true},
                  {time:'10:30',done:false,task:'Rice harvest — BATCH-2411. Target: 560kg',type:'harvest',field:'Field X'},
                  {time:'13:00',done:false,task:'Soil moisture sensor SM-FE-01 battery replacement',type:'maintenance',field:'Field E'},
                  {time:'14:00',done:false,task:'Drone NDVI survey — Fields M, K post-spray',type:'drone',field:'Field M, K'},
                  {time:'16:00',done:false,task:'FoodMart delivery coordination — advance to Oct 16 due to rain forecast',type:'logistics',field:'—'},
                  {time:'17:30',done:false,task:'End-of-day data review + activity log sign-off',type:'admin',field:'All'},
                ].map(t => (
                  <div key={t.time} className={`flex items-center gap-3 p-2.5 rounded-xl ${t.urgent ? 'bg-red-50/30 border border-red-200' : 'hover:bg-[rgb(var(--c-bg))]'} ${t.done ? 'opacity-50' : ''}`}>
                    <span className="text-[10px] font-mono text-[rgb(var(--c-muted))] w-10 shrink-0">{t.time}</span>
                    <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${t.done ? 'bg-green-500 border-green-500' : t.urgent ? 'border-red-400' : 'border-[rgb(var(--c-border))]'}`}>
                      {t.done && <span className="text-white text-[8px]">✓</span>}
                    </div>
                    <p className={`text-xs flex-1 ${t.urgent ? 'font-extrabold text-red-700 dark:text-red-400' : t.done ? 'line-through' : 'font-semibold'}`}>{t.task}</p>
                    <Badge color={t.type === 'harvest' ? 'green' : t.type === 'spray' ? 'red' : t.type === 'drone' ? 'blue' : t.type === 'system' ? 'teal' : 'gray'} size="xs">{t.field}</Badge>
                  </div>
                ))}
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {tab === 'profitability' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <KPICard title="Gross Revenue (YTD)" value="$12,840" trendValue="+18%" trend="up" color="green" icon="💰" subtitle="vs $10,880 target" sparkData={[6200,7400,8100,8800,9600,10400,11200,12840]}/>
            <KPICard title="Net Farm Income" value="$6,284" trendValue="+24%" trend="up" color="blue" icon="📈" subtitle="Margin: 49%" sparkData={[2400,3100,3800,4400,4900,5400,5840,6284]}/>
            <KPICard title="Input Cost/kg Produced" value="₦0.48" trendValue="-8%" trend="up" color="teal" icon="🧪" subtitle="vs ₦0.62 national avg" sparkData={[0.56,0.54,0.52,0.51,0.50,0.49,0.48,0.48]}/>
            <KPICard title="Revenue per Hectare" value="$733/ha" trendValue="+15%" trend="up" color="amber" icon="🌾" subtitle="Across 17.5 ha" sparkData={[480,520,560,600,640,680,710,733]}/>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="💹 Live P&L — Current Season">
              <div className="space-y-2">
                <div className="p-3 bg-green-50 dark:bg-green-900/10 rounded-xl border border-green-200 mb-3">
                  <div className="flex justify-between items-center">
                    <p className="font-extrabold text-green-700">Net Farm Income (YTD)</p>
                    <p className="text-2xl font-black text-green-700">$6,284</p>
                  </div>
                  <ProgressBar value={6284} max={8000} color="green" height="h-2" className="mt-2"/>
                  <p className="text-[9px] text-green-600 mt-1">79% of $8,000 annual target</p>
                </div>
                {[
                  {cat:'Crop Sales (Rice, Chilli, Cabbage)',val:10840,type:'revenue'},
                  {cat:'Livestock Sales (Cattle, Goats)',val:1680,type:'revenue'},
                  {cat:'Carbon Credits Sold',val:320,type:'revenue'},
                  {cat:'Total Revenue',val:12840,type:'total_revenue'},
                  {cat:'Seeds & Inputs',val:-2840,type:'expense'},
                  {cat:'Labour (permanent + casual)',val:-1920,type:'expense'},
                  {cat:'Equipment & Fuel',val:-840,type:'expense'},
                  {cat:'Irrigation & Water',val:-380,type:'expense'},
                  {cat:'Compliance & Certifications',val:-280,type:'expense'},
                  {cat:'Loan Repayments (BOA)',val:-240,type:'expense'},
                  {cat:'Other Overheads',val:-56,type:'expense'},
                  {cat:'Total Costs',val:-6556,type:'total_cost'},
                ].map(r => (
                  <div key={r.cat} className={`flex justify-between items-center text-xs py-1.5 px-2 rounded ${r.type === 'total_revenue' ? 'bg-green-50 dark:bg-green-900/10 font-extrabold' : r.type === 'total_cost' ? 'bg-red-50 dark:bg-red-900/10 font-extrabold' : ''}`}>
                    <span className={r.type.includes('total') ? 'font-extrabold' : 'text-[rgb(var(--c-muted))]'}>{r.cat}</span>
                    <span className={`font-bold ${r.val > 0 ? 'text-green-600' : 'text-red-500'}`}>{r.val > 0 ? '+' : ''}${Math.abs(r.val).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </DataCard>

            <div className="space-y-4">
              <DataCard title="🌾 Profitability by Crop">
                <div className="space-y-2">
                  {[
                    {crop:'Chilli F1',area:3.9,revenue:4840,cost:1920,margin:60.3,roi:152,icon:'🌶'},
                    {crop:'Rice FARO 44',area:4.2,revenue:3920,cost:2840,margin:27.6,roi:38,icon:'🌾'},
                    {crop:'Cabbage KK Cross',area:2.8,revenue:2480,cost:1480,margin:40.3,roi:68,icon:'🥬'},
                    {crop:'Livestock (mixed)',area:null,revenue:1680,cost:840,margin:50.0,roi:100,icon:'🐄'},
                    {crop:'Potato',area:3.1,revenue:1840,cost:1280,margin:30.4,roi:44,icon:'🥔'},
                    {crop:'Carbon Credits',area:null,revenue:320,cost:0,margin:100,roi:999,icon:'🌍'},
                  ].map(c => (
                    <div key={c.crop} className="flex items-center gap-3 p-2.5 bg-[rgb(var(--c-bg))] rounded-xl">
                      <span className="text-xl shrink-0">{c.icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="font-bold text-xs">{c.crop}</p>
                          <p className="font-extrabold text-xs text-green-600">${c.revenue.toLocaleString()}</p>
                        </div>
                        <ProgressBar value={c.margin} max={100} color={c.margin >= 50 ? 'green' : c.margin >= 30 ? 'blue' : 'amber'} height="h-1.5" className="my-0.5"/>
                        <div className="flex gap-2 text-[9px] text-[rgb(var(--c-muted))]">
                          <span>Margin: <span className="font-bold text-green-600">{c.margin}%</span></span>
                          <span>ROI: <span className="font-bold text-blue-600">{c.roi === 999 ? '∞' : c.roi + '%'}</span></span>
                          {c.area && <span>Cost: ${c.cost.toLocaleString()}</span>}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </DataCard>
            </div>
          </div>
        </div>
      )}

      {tab === 'field_pulse' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🌾 Field Pulse — Live Field Overview" message="Real-time health, moisture, crop stage, and alerts for all active fields." dismissible/>
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
            {[
              {field:'Field X',crop:'Rice (FARO 44)',area:'4.2ha',stage:'Ripening',dap:71,health:88,moisture:62,pest:'low',ndvi:0.72,alerts:[],harvest_eta:'3 days',income_fcst:'$1,820',color:'green'},
              {field:'Field M',crop:'Potato (Kinigi)',area:'3.1ha',stage:'Tuber bulking',dap:56,health:64,moisture:22,pest:'critical',ndvi:0.58,alerts:['Aphid >ET — spray TODAY','Moisture critically low'],harvest_eta:'29 days',income_fcst:'$1,280',color:'red'},
              {field:'Field Z',crop:'Cabbage (KK Cross)',area:'2.8ha',stage:'Head formation',dap:45,health:91,moisture:70,pest:'low',ndvi:0.81,alerts:[],harvest_eta:'8 days',income_fcst:'$840',color:'green'},
              {field:'Field K',crop:'Chilli F1 Hybrid',area:'3.9ha',stage:'Fruiting',dap:66,health:82,moisture:55,pest:'medium',ndvi:0.68,alerts:['Thrips near threshold'],harvest_eta:'40 days',income_fcst:'$1,680',color:'amber'},
              {field:'Field E',crop:'Maize (SAMMAZ 15)',area:'2.0ha',stage:'Vegetative V4',dap:30,health:44,moisture:18,pest:'low',ndvi:0.48,alerts:['💧 WATER STRESS CRITICAL','SHI 48 — very poor soil'],harvest_eta:'66 days',income_fcst:'$580',color:'red'},
              {field:'Field A',crop:'Preparing (Nov)',area:'1.5ha',stage:'Land prep',dap:0,health:72,moisture:48,pest:'none',ndvi:0.22,alerts:[],harvest_eta:'N/A (next season)',income_fcst:'—',color:'teal'},
            ].map(f => (
              <div key={f.field} className={`bg-[rgb(var(--c-surface))] rounded-2xl border-2 overflow-hidden ${f.color === 'red' ? 'border-red-300' : f.color === 'amber' ? 'border-amber-200' : f.color === 'green' ? 'border-green-200' : 'border-[rgb(var(--c-border))]'}`}>
                <div className={`px-4 py-3 flex items-center justify-between ${f.color === 'red' ? 'bg-red-50/40 dark:bg-red-900/10' : f.color === 'amber' ? 'bg-amber-50/40 dark:bg-amber-900/10' : f.color === 'green' ? 'bg-green-50/30 dark:bg-green-900/5' : 'bg-[rgb(var(--c-bg))]'}`}>
                  <div>
                    <p className="font-black text-sm">{f.field}</p>
                    <p className="text-[10px] text-[rgb(var(--c-muted))]">{f.crop} · {f.area}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-extrabold text-sm">{f.stage}</p>
                    <p className="text-[9px] text-[rgb(var(--c-muted))]">DAP {f.dap}</p>
                  </div>
                </div>
                <div className="p-3 space-y-2">
                  <div className="grid grid-cols-4 gap-2 text-[10px]">
                    {[['❤️ Health',f.health+'%',f.health<60?'text-red-500':f.health<80?'text-amber-500':'text-green-600'],
                      ['💧 Moisture',f.moisture+'%',f.moisture<30?'text-red-500':f.moisture<50?'text-amber-500':'text-blue-600'],
                      ['🛰️ NDVI',f.ndvi,f.ndvi<0.5?'text-red-500':f.ndvi<0.65?'text-amber-500':'text-green-600'],
                      ['🐛 Pest',f.pest,f.pest==='critical'?'text-red-600 font-bold':f.pest==='medium'?'text-amber-500':'text-green-600'],
                    ].map(([l,v,c]) => (
                      <div key={l} className="bg-[rgb(var(--c-bg))] rounded-lg p-1.5 text-center">
                        <p className="text-[8px] text-[rgb(var(--c-muted))]">{l}</p>
                        <p className={`font-extrabold ${c}`}>{v}</p>
                      </div>
                    ))}
                  </div>
                  {f.alerts.length > 0 && (
                    <div className="space-y-1">
                      {f.alerts.map(a => (
                        <div key={a} className="flex items-center gap-1.5 text-[9px] bg-red-50 dark:bg-red-900/10 border border-red-200 rounded-lg px-2 py-1">
                          <span>🚨</span><span className="font-bold text-red-600">{a}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="flex items-center justify-between text-[10px] pt-1 border-t border-[rgb(var(--c-border))]">
                    <span className="text-[rgb(var(--c-muted))]">Harvest ETA: <span className="font-bold text-[rgb(var(--c-text))]">{f.harvest_eta}</span></span>
                    <span className="font-extrabold text-green-600">{f.income_fcst}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}

const mockDashboard = {
  insights:[
    {id:1,title:'Optimal Harvest Window',message:'Field X rice crop is 94% mature. Harvest in the next 5–7 days for peak yield.',severity:'success',action:'View Field',icon:'🌾',confidence:91},
    {id:2,title:'Soil Nitrogen Deficiency',message:'Field M soil nitrogen at 30% — below optimal. Apply NPK fertilizer before next planting.',severity:'warning',action:'View Soil',icon:'⚗️',confidence:87},
    {id:3,title:'Rainfall Expected',message:'Heavy rain forecast Tue–Wed. Delay Field K spraying 3 days to avoid runoff.',severity:'info',action:'View Weather',icon:'🌧️',confidence:83},
    {id:4,title:'Equipment Service Overdue',message:'John Deere S780 maintenance is 12 days overdue. Downtime risk increasing.',severity:'error',action:'View Equipment',icon:'🔧',confidence:99},
  ],
  kpis:[
    {label:'Total Fields',value:'24',unit:'fields',change:2,changeType:'up',color:'green',sparkline:[18,19,20,20,21,22,23,24],subtitle:'6 active crops'},
    {label:'Total Harvest',value:'1,456',unit:'Kg',change:25,changeType:'up',color:'orange',sparkline:[900,980,1100,1150,1200,1310,1390,1456],subtitle:'This season'},
    {label:'Water Used',value:'8,240',unit:'L/day',change:-8,changeType:'down',color:'blue',sparkline:[9200,9100,8900,8700,8500,8400,8280,8240],subtitle:'↓ vs last week'},
    {label:'Active Alerts',value:'4',unit:'alerts',change:1,changeType:'up',color:'red',sparkline:[1,2,2,3,3,3,3,4],subtitle:'2 critical'},
    {label:'Net Revenue',value:'$12,840',unit:'',change:18,changeType:'up',color:'green',sparkline:[9000,9400,9800,10200,10800,11400,12100,12840],subtitle:'This month'},
    {label:'Open Tasks',value:'7',unit:'tasks',change:-3,changeType:'down',color:'purple',sparkline:[12,11,10,10,9,9,8,7],subtitle:'2 overdue'},
  ],
  fields:[
    {name:'Field X',code:'FX',size:4.2,status:'active',currentCrop:'Rice',healthScore:88,soilMoisture:62,lastWatered:'2h ago',pestRisk:'medium',daysToHarvest:12,grid:[['planted','ready','ready','ready'],['ready','ready','planted','planted'],['planted','ready','planted','planted'],['ready','planted','planted','ready'],['planted','planted','ready','ready']]},
    {name:'Field M',code:'FM',size:3.1,status:'active',currentCrop:'Potato',healthScore:72,soilMoisture:45,lastWatered:'5h ago',pestRisk:'high',daysToHarvest:0,grid:[['ready','ready','planted','planted'],['planted','planted','ready','ready'],['ready','planted','planted','ready'],['planted','ready','ready','planted'],['ready','ready','planted','planted']]},
    {name:'Field E',code:'FE',size:2.8,status:'fallow',currentCrop:null,healthScore:45,soilMoisture:28,lastWatered:'2d ago',pestRisk:'low',daysToHarvest:0,grid:[['empty','empty','ready','empty'],['empty','ready','ready','empty'],['empty','empty','planted','planted'],['empty','empty','planted','planted'],['empty','empty','empty','empty']]},
    {name:'Field Z',code:'FZ',size:5.6,status:'active',currentCrop:'Cabbage',healthScore:91,soilMoisture:70,lastWatered:'1h ago',pestRisk:'low',daysToHarvest:5,grid:[['ready','planted','planted','ready'],['planted','ready','ready','planted'],['ready','ready','planted','ready'],['planted','planted','ready','ready'],['ready','ready','ready','planted']]},
    {name:'Field K',code:'FK',size:3.9,status:'active',currentCrop:'Chilli',healthScore:84,soilMoisture:55,lastWatered:'3h ago',pestRisk:'medium',daysToHarvest:18,grid:[['planted','ready','planted','ready'],['ready','planted','ready','planted'],['planted','planted','ready','ready'],['ready','ready','planted','planted'],['planted','ready','ready','planted']]},
    {name:'Field A',code:'FA',size:1.5,status:'preparing',currentCrop:null,healthScore:60,soilMoisture:38,lastWatered:'8h ago',pestRisk:'low',daysToHarvest:0,grid:[['empty','empty','empty','ready'],['empty','empty','ready','planted'],['empty','ready','planted','planted'],['empty','planted','planted','empty'],['empty','empty','empty','empty']]},
  ],
  harvestCategories:[
    {name:'Rice',weight:560,change:-4,icon:'🌾',color:'#f97316'},{name:'Potato',weight:425,change:8,icon:'🥔',color:'#a78bfa'},
    {name:'Chilli',weight:330,change:10,icon:'🌶️',color:'#ef4444'},{name:'Cabbage',weight:288,change:-3,icon:'🥬',color:'#22c55e'},
    {name:'Tomato',weight:258,change:12,icon:'🍅',color:'#f43f5e'},{name:'Wheat',weight:198,change:5,icon:'🌾',color:'#fbbf24'},
  ],
  harvestGrowth:[
    {month:'Jan',value:4200,target:5000,lastYear:3800,revenue:8400},{month:'Feb',value:3800,target:4500,lastYear:3500,revenue:7600},
    {month:'Mar',value:5100,target:5000,lastYear:4600,revenue:10200},{month:'Apr',value:5800,target:5500,lastYear:5200,revenue:11600},
    {month:'May',value:8500,target:7000,lastYear:7200,revenue:17000},{month:'Jun',value:6200,target:6500,lastYear:5900,revenue:12400},
    {month:'Jul',value:7100,target:7000,lastYear:6600,revenue:14200},{month:'Aug',value:6800,target:7500,lastYear:6200,revenue:13600},
    {month:'Sep',value:7400,target:7200,lastYear:6800,revenue:14800},{month:'Oct',value:8100,target:8000,lastYear:7500,revenue:16200},
    {month:'Nov',value:5900,target:6000,lastYear:5400,revenue:11800},{month:'Dec',value:4600,target:5000,lastYear:4200,revenue:9200},
  ],
  seedsStock:[
    {name:'Tomato',count:5,max:300,color:'#ef4444',status:'critical'},{name:'Rice',count:20,max:300,color:'#f97316',status:'low'},
    {name:'Cabbage',count:50,max:300,color:'#22c55e',status:'ok'},{name:'Chilli',count:120,max:300,color:'#22c55e',status:'ok'},
    {name:'Potato',count:205,max:300,color:'#16a34a',status:'good'},{name:'Wheat',count:280,max:300,color:'#16a34a',status:'good'},
  ],
  totalHarvest:{totalKg:1456,breakdown:[{name:'Rice',percentage:65,color:'#f97316',kg:946},{name:'Vegetables',percentage:10,color:'#3b82f6',kg:146},{name:'Fruit',percentage:20,color:'#22c55e',kg:291},{name:'Flower',percentage:5,color:'#ef4444',kg:73}]},
  waterUsage:[{field:'Field X',used:1240,limit:1500,trend:'stable'},{field:'Field M',used:980,limit:1200,trend:'down'},{field:'Field Z',used:1800,limit:1800,trend:'critical'},{field:'Field K',used:640,limit:1000,trend:'stable'}],
  pestAlerts:[{id:1,field:'Field X',pest:'Aphids',severity:'medium',daysAgo:2},{id:2,field:'Field M',pest:'Leaf Blight',severity:'high',daysAgo:1},{id:3,field:'Field K',pest:'Root Rot',severity:'critical',daysAgo:0}],
  recentActivity:[{id:1,message:'Rice harvest completed on Field X — 560 Kg',time:'2h ago',icon:'wheat',color:'orange'},{id:2,message:'Aphid alert raised on Field M — medium severity',time:'4h ago',icon:'bug',color:'red'},{id:3,message:'Field Z drip irrigation schedule updated',time:'6h ago',icon:'droplets',color:'blue'},{id:4,message:'Sarah Johnson promoted to Farm Manager',time:'1d ago',icon:'user',color:'green'},{id:5,message:'Inventory restock: 24 bags NPK fertilizer received',time:'1d ago',icon:'box',color:'teal'},{id:6,message:'Equipment oil change — Kubota M7 completed',time:'2d ago',icon:'wrench',color:'purple'}],
  tasks:{total:7,overdue:2,dueToday:1,recent:[{id:1,title:'Apply fertilizer - Field M',priority:'high'},{id:2,title:'Irrigation check - Field Z',priority:'urgent'},{id:3,title:'Equipment oil change - Kubota',priority:'medium'}]},
  financial:{monthIncome:8500,monthExpense:3100,netProfit:5400,profitMargin:63.5,pendingPayments:2,pendingAmount:1200},
  weather:{today:{condition:'Partly Cloudy',temp:28,humidity:65,wind:12,icon:'⛅',uvIndex:6,feelsLike:31},forecast:[{day:'Mon',icon:'☀️',high:30,low:22,rain:0},{day:'Tue',icon:'🌧️',high:25,low:20,rain:80},{day:'Wed',icon:'⛅',high:27,low:21,rain:20},{day:'Thu',icon:'☀️',high:32,low:23,rain:0},{day:'Fri',icon:'🌩️',high:24,low:19,rain:95}]},
  sensorData:[{sensor:'SM-FX-01',field:'Field X',type:'soil_moisture',value:62,unit:'%',status:'ok',battery:85},{sensor:'SM-FM-01',field:'Field M',type:'soil_moisture',value:45,unit:'%',status:'low',battery:62},{sensor:'TMP-FZ-01',field:'Field Z',type:'soil_temp',value:24.5,unit:'°C',status:'ok',battery:91},{sensor:'PH-FK-01',field:'Field K',type:'ph',value:6.8,unit:'pH',status:'ok',battery:78}],
  dateRange:{label:'1 Oct – 15 Oct 2023'},
  notifications:3,
  lastUpdated:new Date().toISOString(),
};
