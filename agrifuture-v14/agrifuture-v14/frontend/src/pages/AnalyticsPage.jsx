import { useState, useMemo } from 'react';
import { TrendingUp, TrendingDown, Leaf, Zap, BarChart2, Download, RefreshCw, Target, Award, Droplets, Wind, Sun, DollarSign, Package, Users, Calendar, Filter, Plus } from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ComposedChart, Line, LineChart, Cell, PieChart, Pie, Legend, ReferenceLine, ScatterChart, Scatter } from 'recharts';
import { PageHeader, StatCard, Badge, Button, Tabs, DataCard, ProgressBar, AlertBanner, FilterBar, LiveBadge, ValueTrend, CompareBar, SplitStat, FormField, Input, Select, KPICard, MetricRing, RiskMatrix } from '../components/ui/index.jsx';
import { useToast } from '../context/ToastContext';

const CT = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-3 shadow-xl text-xs">
      <p className="font-bold mb-1.5 text-[rgb(var(--c-text))]">{label}</p>
      {payload.map(p => <p key={p.name} style={{ color: p.color || p.stroke }} className="mb-0.5">{p.name}: <span className="font-bold">{typeof p.value === 'number' ? p.value.toLocaleString() : p.value}</span></p>)}
    </div>
  );
};

const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6'];

export default function AnalyticsPage() {
  const toast = useToast();
  const [tab, setTab] = useState('overview');
  const [period, setPeriod] = useState('12m');
  const [loading, setLoading] = useState(false);

  const refresh = async () => {
    setLoading(true);
    await new Promise(r => setTimeout(r, 900));
    setLoading(false);
    toast.success('Analytics refreshed!');
  };

  const exportReport = () => toast.success('Analytics report exported as PDF.');

  return (
    <div className="p-4 lg:p-6">
      <PageHeader title="Farm Analytics" subtitle="Comprehensive performance insights, yield analysis & carbon footprint"
        actions={<>
          <div className="flex gap-1 bg-[rgb(var(--c-bg))] p-0.5 rounded-xl border border-[rgb(var(--c-border))]">
            {['3m', '6m', '12m', 'all'].map(p => (
              <button key={p} onClick={() => setPeriod(p)} className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition ${period === p ? 'bg-[rgb(var(--c-surface))] shadow-sm text-[rgb(var(--c-text))]' : 'text-[rgb(var(--c-muted))]'}`}>{p}</button>
            ))}
          </div>
          <Button variant="secondary" size="sm" icon={<RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />} onClick={refresh}>Refresh</Button>
          <Button variant="secondary" size="sm" icon={<Download className="w-4 h-4" />} onClick={exportReport}>Export PDF</Button>
        </>}
      />

      <div className="mb-5">
        <Tabs tabs={[{ value: 'overview', label: 'Overview' }, { value: 'yield', label: 'Yield Analysis' }, { value: 'financial', label: 'Financial Performance' }, { value: 'predictions', label: 'AI Predictions' }, { value: 'carbon', label: 'Carbon Footprint' }, { value: 'benchmark', label: '📊 Benchmarking' }, { value: 'kpi', label: '🎯 KPI Builder' }, { value: 'cohort', label: '🔬 Cohort Analysis' }, { value: 'roi', label: '💹 ROI Tracker' }, { value: 'risk', label: '⚠️ Risk Matrix' }, { value: 'water_analytics', label: '💧 Water Analytics' }, { value: 'labour', label: '👷 Labour Analytics' }, { value: 'crop_intelligence', label: '🌾 Crop Intelligence' }, { value: 'market_analytics', label: '📈 Market Analytics' }]} active={tab} onChange={setTab} variant="underline" />
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Total Yield (YTD)" value="248.4 t" icon={<Leaf className="w-5 h-5" />} color="green" change={18} changeType="up" subtitle="vs 210t last year" />
            <StatCard label="Revenue (YTD)" value="$86,200" icon={<TrendingUp className="w-5 h-5" />} color="blue" change={22} changeType="up" />
            <StatCard label="Profit Margin" value="34.2%" icon={<Target className="w-5 h-5" />} color="purple" change={5} changeType="up" />
            <StatCard label="Carbon Score" value="B+" icon={<Wind className="w-5 h-5" />} color="teal" subtitle="68/100 sustainability" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="Monthly Revenue vs Expense">
              <ResponsiveContainer width="100%" height={220}>
                <ComposedChart data={mockMonthlyPL}>
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} tickFormatter={v => `$${v / 1000}k`} />
                  <Tooltip content={<CT />} />
                  <Legend iconSize={8} wrapperStyle={{ fontSize: 10 }} />
                  <ReferenceLine y={0} stroke="rgb(var(--c-border))" />
                  <Bar dataKey="revenue" name="Revenue" fill="#22c55e" radius={[4, 4, 0, 0]} barSize={12} />
                  <Bar dataKey="expense" name="Expense" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={12} />
                  <Line type="monotone" dataKey="profit" name="Net Profit" stroke="#3b82f6" strokeWidth={2.5} dot={false} />
                </ComposedChart>
              </ResponsiveContainer>
            </DataCard>

            <DataCard title="Field Performance Radar">
              <ResponsiveContainer width="100%" height={220}>
                <RadarChart data={mockRadar}>
                  <PolarGrid stroke="rgb(var(--c-border))" />
                  <PolarAngleAxis dataKey="metric" tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 8, fill: 'rgb(var(--c-muted))' }} />
                  <Radar name="This Season" dataKey="current" stroke="#22c55e" fill="#22c55e" fillOpacity={0.3} strokeWidth={2} />
                  <Radar name="Last Season" dataKey="previous" stroke="#94a3b8" fill="#94a3b8" fillOpacity={0.15} strokeWidth={1.5} strokeDasharray="4 2" />
                  <Legend iconSize={8} wrapperStyle={{ fontSize: 10 }} />
                  <Tooltip content={<CT />} />
                </RadarChart>
              </ResponsiveContainer>
            </DataCard>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <DataCard title="Top Performing Fields">
              <div className="space-y-3">
                {mockFieldPerformance.sort((a, b) => b.score - a.score).map((f, i) => (
                  <div key={f.field}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-extrabold text-white ${i === 0 ? 'bg-amber-400' : i === 1 ? 'bg-gray-400' : i === 2 ? 'bg-amber-600' : 'bg-[rgb(var(--c-muted))]'}`}>{i + 1}</span>
                        <span className="text-xs font-bold text-[rgb(var(--c-text))]">{f.field}</span>
                      </div>
                      <span className="text-xs font-extrabold text-green-600">{f.score}/100</span>
                    </div>
                    <ProgressBar value={f.score} max={100} color={f.score >= 80 ? 'green' : f.score >= 60 ? 'blue' : 'amber'} height="h-1.5" />
                  </div>
                ))}
              </div>
            </DataCard>

            <DataCard title="Crop Revenue Split">
              <div className="flex items-center gap-4">
                <PieChart width={110} height={110}>
                  <Pie data={mockCropRevenue} cx={50} cy={50} innerRadius={30} outerRadius={50} dataKey="value" strokeWidth={0} paddingAngle={2}>
                    {mockCropRevenue.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                </PieChart>
                <div className="flex-1 space-y-1.5">
                  {mockCropRevenue.map((c, i) => (
                    <div key={c.crop} className="flex items-center gap-2 text-xs">
                      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                      <span className="flex-1 truncate text-[rgb(var(--c-text))]">{c.crop}</span>
                      <span className="font-bold text-[rgb(var(--c-muted))]">{c.pct}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </DataCard>

            <DataCard title="KPI Summary">
              <div className="space-y-3">
                {[
                  ['Water Use Efficiency', 82, 'blue'], ['Fertilizer Efficiency', 76, 'green'], ['Pest Control Rate', 91, 'purple'],
                  ['Harvest Success Rate', 94, 'green'], ['Task Completion', 88, 'amber'], ['Equipment Uptime', 97, 'teal'],
                ].map(([label, val, color]) => (
                  <div key={label}>
                    <div className="flex justify-between text-xs mb-1"><span className="text-[rgb(var(--c-muted))]">{label}</span><span className="font-bold text-[rgb(var(--c-text))]">{val}%</span></div>
                    <ProgressBar value={val} max={100} color={color} height="h-1.5" />
                  </div>
                ))}
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* YIELD ANALYSIS */}
      {tab === 'yield' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Total Yield" value="248.4 t" color="green" change={18} changeType="up" />
            <StatCard label="Best Field" value="Field X" color="blue" subtitle="12.4 t/ha" />
            <StatCard label="Avg Yield/Ha" value="11.8 t/ha" color="purple" change={8} changeType="up" />
            <StatCard label="Harvest Efficiency" value="94%" color="teal" subtitle="vs 89% last yr" />
          </div>

          <DataCard title="Monthly Yield by Crop">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={mockYieldByMonth}>
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} tickFormatter={v => `${v}t`} />
                <Tooltip content={<CT />} />
                <Legend iconSize={8} wrapperStyle={{ fontSize: 10 }} />
                <Bar dataKey="rice" name="Rice" stackId="a" fill="#22c55e" />
                <Bar dataKey="maize" name="Maize" stackId="a" fill="#f59e0b" />
                <Bar dataKey="tomato" name="Tomato" stackId="a" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </DataCard>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="Yield per Field (t/ha)">
              <div className="space-y-3">
                {mockFieldYield.map(f => (
                  <div key={f.field}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-semibold text-[rgb(var(--c-text))]">{f.field}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-[rgb(var(--c-muted))]">Target: {f.target}t/ha</span>
                        <span className={`font-bold ${f.actual >= f.target ? 'text-green-600' : 'text-red-500'}`}>{f.actual}t/ha</span>
                      </div>
                    </div>
                    <div className="relative">
                      <ProgressBar value={f.actual} max={Math.max(f.target * 1.2, f.actual)} color={f.actual >= f.target ? 'green' : 'amber'} height="h-2" />
                      <div className="absolute top-0 h-2 w-0.5 bg-gray-400" style={{ left: `${(f.target / Math.max(f.target * 1.2, f.actual)) * 100}%` }} title={`Target: ${f.target}`} />
                    </div>
                  </div>
                ))}
              </div>
            </DataCard>

            <DataCard title="Year-over-Year Yield Comparison">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={mockYoYYield} barSize={20}>
                  <XAxis dataKey="crop" tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} tickFormatter={v => `${v}t`} />
                  <Tooltip content={<CT />} />
                  <Legend iconSize={8} wrapperStyle={{ fontSize: 10 }} />
                  <Bar dataKey="lastYear" name="Last Year" fill="#94a3b8" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="thisYear" name="This Year" fill="#22c55e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </DataCard>
          </div>
        </div>
      )}

      {/* FINANCIAL PERFORMANCE */}
      {tab === 'financial' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="YTD Revenue" value="$86,200" color="green" change={22} changeType="up" />
            <StatCard label="YTD Expenses" value="$56,700" color="red" change={8} changeType="up" />
            <StatCard label="Net Profit" value="$29,500" color="blue" change={45} changeType="up" />
            <StatCard label="ROI" value="52%" color="purple" subtitle="vs 38% last year" />
          </div>

          <DataCard title="Revenue by Crop (YTD)">
            <ResponsiveContainer width="100%" height={220}>
              <ComposedChart data={mockCropFinancials} layout="vertical">
                <XAxis type="number" tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} tickFormatter={v => `$${v / 1000}k`} />
                <YAxis type="category" dataKey="crop" tick={{ fontSize: 11, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} width={60} />
                <Tooltip content={<CT />} />
                <Legend iconSize={8} wrapperStyle={{ fontSize: 10 }} />
                <Bar dataKey="revenue" name="Revenue" fill="#22c55e" radius={[0, 4, 4, 0]} barSize={12} />
                <Bar dataKey="cost" name="Cost" fill="#ef4444" radius={[0, 4, 4, 0]} barSize={12} />
              </ComposedChart>
            </ResponsiveContainer>
          </DataCard>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="Profit Margin Trend">
              <ResponsiveContainer width="100%" height={180}>
                <AreaChart data={mockMarginTrend}>
                  <defs><linearGradient id="gMargin" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} /><stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} /></linearGradient></defs>
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} tickFormatter={v => `${v}%`} />
                  <Tooltip content={<CT />} />
                  <Area type="monotone" dataKey="margin" name="Margin %" stroke="#8b5cf6" fill="url(#gMargin)" strokeWidth={2.5} dot={{ fill: '#8b5cf6', r: 3 }} />
                </AreaChart>
              </ResponsiveContainer>
            </DataCard>

            <DataCard title="Cost Breakdown">
              <div className="space-y-2.5">
                {[['Labour', 35, 'red'], ['Inputs (Seeds/Fert)', 28, 'orange'], ['Equipment', 15, 'blue'], ['Irrigation', 12, 'teal'], ['Transport', 7, 'purple'], ['Other', 3, 'gray']].map(([l, v, c]) => (
                  <div key={l}>
                    <div className="flex justify-between text-xs mb-0.5"><span className="text-[rgb(var(--c-text))]">{l}</span><span className="font-bold text-[rgb(var(--c-muted))]">{v}%</span></div>
                    <ProgressBar value={v} max={100} color={c} height="h-1.5" />
                  </div>
                ))}
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* AI PREDICTIONS */}
      {tab === 'predictions' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="AI-Powered Predictions" message="Forecasts are based on historical yield data, weather patterns, soil conditions, and market trends. Confidence levels reflect model certainty." />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {mockPredictions.map(pred => (
              <DataCard key={pred.title} title={pred.title} headerRight={<Badge color={pred.confidence >= 85 ? 'green' : pred.confidence >= 70 ? 'amber' : 'red'} size="xs">{pred.confidence}% confidence</Badge>}>
                <p className="text-3xl font-extrabold text-[rgb(var(--c-text))] mb-1">{pred.value}</p>
                <p className="text-xs text-[rgb(var(--c-muted))] mb-3 leading-relaxed">{pred.description}</p>
                <ProgressBar value={pred.confidence} max={100} color={pred.confidence >= 85 ? 'green' : 'amber'} height="h-1.5" />
                <p className="text-[10px] text-[rgb(var(--c-muted))] mt-2">Expected: {pred.date}</p>
              </DataCard>
            ))}
          </div>

          <DataCard title="12-Month Yield Forecast">
            <ResponsiveContainer width="100%" height={240}>
              <ComposedChart data={mockForecast}>
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} tickFormatter={v => `${v}t`} />
                <Tooltip content={<CT />} />
                <Legend iconSize={8} wrapperStyle={{ fontSize: 10 }} />
                <Area type="monotone" dataKey="lower" name="Lower Bound" fill="#dcfce7" stroke="transparent" fillOpacity={0.6} />
                <Area type="monotone" dataKey="upper" name="Upper Bound" fill="#dcfce7" stroke="transparent" fillOpacity={0} />
                <Line type="monotone" dataKey="actual" name="Actual" stroke="#22c55e" strokeWidth={2.5} dot={{ fill: '#22c55e', r: 3 }} connectNulls={false} />
                <Line type="monotone" dataKey="forecast" name="Forecast" stroke="#3b82f6" strokeWidth={2} strokeDasharray="5 3" dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </DataCard>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="Pest Risk Forecast">
              <div className="space-y-3">
                {[['Stemborer', 'Field M', 78, 'red', '3-7 days'], ['Aphids', 'Field K', 55, 'amber', '10-14 days'], ['Fungal Blight', 'Field X', 42, 'amber', '14-21 days'], ['Whitefly', 'Field Z', 28, 'green', 'Low risk'], ['Locust', 'All Fields', 15, 'green', 'Monitoring']].map(([pest, field, risk, color, timing]) => (
                  <div key={pest} className="flex items-center justify-between p-3 bg-[rgb(var(--c-bg))] rounded-xl">
                    <div>
                      <p className="text-sm font-bold text-[rgb(var(--c-text))]">{pest}</p>
                      <p className="text-xs text-[rgb(var(--c-muted))]">{field} · {timing}</p>
                    </div>
                    <div className="text-right">
                      <Badge color={color} size="xs">{risk}% risk</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </DataCard>

            <DataCard title="Optimal Harvest Windows">
              <div className="space-y-3">
                {[['Rice — Field X', '15–22 Oct 2023', 'Peak', 'green', 92], ['Maize — Field M', '1–10 Nov 2023', 'Optimal', 'green', 87], ['Tomato — Field Z', '20–28 Oct 2023', 'Good', 'blue', 78], ['Cassava — Field E', '15 Dec – 10 Jan', 'Optimal', 'green', 85], ['Yam — Field K', '5–20 Nov 2023', 'Peak', 'green', 90]].map(([crop, window, label, color, score]) => (
                  <div key={crop} className="flex items-center justify-between p-3 bg-[rgb(var(--c-bg))] rounded-xl">
                    <div>
                      <p className="text-sm font-bold text-[rgb(var(--c-text))]">{crop}</p>
                      <p className="text-xs text-[rgb(var(--c-muted))]">📅 {window}</p>
                    </div>
                    <div className="text-right"><Badge color={color} size="xs">{label} · {score}%</Badge></div>
                  </div>
                ))}
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* CARBON FOOTPRINT */}
      {tab === 'carbon' && (
        <div className="space-y-5">
          <div className="bg-gradient-to-br from-teal-600 to-emerald-700 rounded-2xl p-6 text-white shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm opacity-80 mb-1">Carbon Footprint Score</p>
                <p className="text-5xl font-extrabold">68 <span className="text-2xl opacity-80">/ 100</span></p>
                <p className="text-sm opacity-80 mt-1">Grade B+ · Above Industry Average</p>
              </div>
              <div className="text-right">
                <div className="text-6xl font-extrabold opacity-20">🌿</div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[['CO₂ Saved', '12.4t', 'vs conventional'], ['Water Saved', '18%', 'vs last season'], ['Renewables', '31%', 'of energy used']].map(([l, v, sub]) => (
                <div key={l} className="bg-white/15 rounded-xl p-3 text-center">
                  <p className="text-xl font-extrabold">{v}</p>
                  <p className="text-[10px] opacity-70">{l}</p>
                  <p className="text-[9px] opacity-50">{sub}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="Carbon Emission Sources">
              <div className="space-y-3">
                {[['Fertilizer Production', 38, 'red'], ['Machinery Fuel', 28, 'orange'], ['Irrigation Energy', 18, 'blue'], ['Transport & Logistics', 11, 'amber'], ['Waste & Burning', 5, 'gray']].map(([source, pct, color]) => (
                  <div key={source}>
                    <div className="flex justify-between text-xs mb-1"><span className="text-[rgb(var(--c-text))]">{source}</span><span className="font-bold">{pct}%</span></div>
                    <ProgressBar value={pct} max={100} color={color} height="h-2" />
                  </div>
                ))}
              </div>
            </DataCard>

            <DataCard title="Monthly Emission Trend (tCO₂e)">
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={mockCarbonMonthly}>
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: 'rgb(var(--c-muted))' }} axisLine={false} tickLine={false} tickFormatter={v => `${v}t`} />
                  <Tooltip content={<CT />} />
                  <Legend iconSize={8} wrapperStyle={{ fontSize: 10 }} />
                  <Line type="monotone" dataKey="emission" name="Emissions" stroke="#ef4444" strokeWidth={2.5} dot={{ fill: '#ef4444', r: 3 }} />
                  <Line type="monotone" dataKey="target" name="Target" stroke="#22c55e" strokeWidth={1.5} strokeDasharray="4 2" dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </DataCard>
          </div>

          <DataCard title="Sustainability Recommendations">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              {[
                { icon: '🌱', title: 'Switch to Organic Fertilizer', impact: 'Reduce CO₂ by ~4.2t/yr', difficulty: 'Medium', badge: 'high', save: '$1,200/yr' },
                { icon: '☀️', title: 'Install Solar Water Pumps', impact: 'Cut energy emissions 60%', difficulty: 'High', badge: 'high', save: '$2,400/yr' },
                { icon: '💧', title: 'Drip Irrigation on All Fields', impact: 'Save 18% water use', difficulty: 'Medium', badge: 'medium', save: '$800/yr' },
                { icon: '🌿', title: 'Cover Cropping in Dry Season', impact: 'Sequester ~1.8tCO₂', difficulty: 'Low', badge: 'medium', save: '$400/yr' },
                { icon: '🔄', title: 'Crop Rotation Program', impact: 'Reduce pest chemicals 30%', difficulty: 'Low', badge: 'low', save: '$600/yr' },
                { icon: '🚜', title: 'Electric Tractor Trial', impact: 'Cut fuel emissions 80%', difficulty: 'High', badge: 'high', save: '$3,200/yr' },
              ].map(r => (
                <div key={r.title} className="p-4 bg-[rgb(var(--c-bg))] rounded-xl border border-[rgb(var(--c-border))] flex items-start gap-3">
                  <span className="text-2xl shrink-0">{r.icon}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-sm font-bold text-[rgb(var(--c-text))]">{r.title}</p>
                      <Badge color={r.badge === 'high' ? 'green' : r.badge === 'medium' ? 'blue' : 'gray'} size="xs">{r.badge} impact</Badge>
                    </div>
                    <p className="text-xs text-[rgb(var(--c-muted))]">{r.impact}</p>
                    <p className="text-xs font-bold text-green-600 mt-0.5">💰 Save {r.save}</p>
                  </div>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {/* BENCHMARKING TAB */}
      {tab === 'benchmark' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="Industry Benchmarking" message="Your farm performance compared to regional averages and top 10% performers in West Africa." dismissible/>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="Your Farm vs Regional Average vs Top 10%">
              <div className="space-y-4">
                {[
                  {metric:'Rice Yield (t/ha)',yours:4.6,regional:3.8,top:5.8,unit:'t/ha'},
                  {metric:'Water Use Efficiency',yours:82,regional:68,top:94,unit:'%'},
                  {metric:'Gross Margin',yours:63,regional:48,top:78,unit:'%'},
                  {metric:'Labour Productivity (ha/worker)',yours:2.8,regional:2.1,top:4.2,unit:'ha'},
                  {metric:'Input Cost per Hectare',yours:1840,regional:2100,top:1420,unit:'$'},
                  {metric:'Soil Health Score',yours:75,regional:62,top:91,unit:'/100'},
                ].map(b=>(
                  <div key={b.metric} className="space-y-1.5">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="font-semibold text-[rgb(var(--c-text))]">{b.metric}</span>
                      <div className="flex gap-3 text-[9px]">
                        <span className="text-blue-600 font-bold">You: {b.yours}{b.unit==='%'?'%':` ${b.unit}`}</span>
                        <span className="text-[rgb(var(--c-muted))]">Avg: {b.regional}{b.unit==='%'?'%':` ${b.unit}`}</span>
                        <span className="text-green-600 font-bold">Top: {b.top}{b.unit==='%'?'%':` ${b.unit}`}</span>
                      </div>
                    </div>
                    <div className="relative h-3 bg-[rgb(var(--c-bg))] rounded-full overflow-hidden">
                      <div className="absolute inset-y-0 left-0 bg-[rgb(var(--c-border))] rounded-full" style={{width:`${Math.min((b.regional/b.top)*100,100)}%`}}/>
                      <div className="absolute inset-y-0 left-0 bg-blue-500 rounded-full opacity-80" style={{width:`${Math.min((b.yours/b.top)*100,100)}%`}}/>
                    </div>
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="Performance Ranking vs Peers">
              <div className="space-y-3">
                <div className="text-center bg-gradient-to-br from-green-50 to-emerald-100 dark:from-green-900/20 dark:to-emerald-800/10 rounded-2xl p-6 mb-4">
                  <p className="text-5xl font-black text-green-600">Top 28%</p>
                  <p className="text-sm font-bold text-green-700 mt-1">of farms in your region</p>
                  <p className="text-xs text-green-600 mt-0.5">Based on 847 comparable farms</p>
                </div>
                {[
                  {category:'Yield Efficiency',rank:'Top 22%',icon:'🌾',up:true},
                  {category:'Water Management',rank:'Top 35%',icon:'💧',up:true},
                  {category:'Financial Performance',rank:'Top 18%',icon:'💰',up:true},
                  {category:'Pest Management',rank:'Top 41%',icon:'🐛',up:false},
                  {category:'Soil Health',rank:'Top 29%',icon:'🌱',up:true},
                ].map(r=>(
                  <div key={r.category} className="flex items-center gap-3 p-2.5 bg-[rgb(var(--c-bg))] rounded-xl">
                    <span className="text-lg">{r.icon}</span>
                    <span className="flex-1 text-xs font-semibold text-[rgb(var(--c-text))]">{r.category}</span>
                    <Badge color={r.up?'green':'amber'} size="xs">{r.rank}</Badge>
                  </div>
                ))}
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* KPI BUILDER TAB */}
      {tab === 'kpi' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[
              {label:'Yield/Cost Ratio',value:'2.8x',target:'3.0x',pct:93,color:'green',icon:'⚖️'},
              {label:'Revenue per Hectare',value:'$2,180',target:'$2,500',pct:87,color:'blue',icon:'💵'},
              {label:'Water Cost/Crop',value:'₦108',target:'₦90',pct:72,color:'amber',icon:'💧'},
              {label:'Gross Margin',value:'63.5%',target:'70%',pct:91,color:'teal',icon:'📈'},
            ].map(k=>(
              <div key={k.label} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-2xl p-4">
                <div className="flex items-center gap-2 mb-2"><span className="text-xl">{k.icon}</span><p className="text-[10px] font-bold text-[rgb(var(--c-muted))] uppercase">{k.label}</p></div>
                <p className="text-2xl font-black text-[rgb(var(--c-text))]">{k.value}</p>
                <p className="text-[9px] text-[rgb(var(--c-muted))] mb-2">Target: {k.target}</p>
                <ProgressBar value={k.pct} max={100} color={k.color} height="h-2"/>
                <p className="text-[9px] text-[rgb(var(--c-muted))] mt-1">{k.pct}% of target</p>
              </div>
            ))}
          </div>
          <DataCard title="Build Custom KPI" headerRight={<Button size="xs" onClick={()=>toast.success('KPI saved to dashboard!')}>Add to Dashboard</Button>}>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <FormField label="KPI Name"><Input placeholder="e.g. Revenue per Field" /></FormField>
              <FormField label="Numerator Metric">
                <Select><option>Revenue</option><option>Yield</option><option>Profit</option><option>Water Used</option></Select>
              </FormField>
              <FormField label="Denominator Metric">
                <Select><option>Hectare</option><option>Field</option><option>Month</option><option>Worker</option></Select>
              </FormField>
              <FormField label="Target Value"><Input type="number" placeholder="e.g. 2500" /></FormField>
              <FormField label="Alert When Below"><Input type="number" placeholder="e.g. 80% of target" /></FormField>
              <FormField label="Display Type">
                <Select><option>Number</option><option>Percentage</option><option>Currency</option><option>Ratio</option></Select>
              </FormField>
            </div>
            <Button className="mt-4" icon={<Plus className="w-4 h-4"/>} onClick={()=>toast.success('KPI created and added to dashboard!')}>Create KPI</Button>
          </DataCard>
        </div>
      )}

      {/* COHORT ANALYSIS TAB */}
      {tab === 'cohort' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Crop Cohorts Tracked','6','blue'],['Best Performer','Rice IR64','green'],['Worst Performer','Field E Fallow','red'],['Avg Cohort Yield','4.8 t/ha','teal']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="🔬 Crop Performance Cohort Matrix">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-[rgb(var(--c-bg))] border-b border-[rgb(var(--c-border))]">
                    {['Crop','Season','Field','Yield (t/ha)','Water Use','Inputs Cost','Revenue','ROI','Status'].map(h => <th key={h} className="px-3 py-2.5 text-left font-extrabold text-[10px] text-[rgb(var(--c-muted))] uppercase">{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {[
                    {crop:'Rice IR64',season:'Wet 2023',field:'Field X',yield:5.4,water:'Efficient',inputs:'$3,200',revenue:'$8,640',roi:170,status:'excellent'},
                    {crop:'Tomato Roma',season:'Wet 2023',field:'Field Z',yield:32.1,water:'High',inputs:'$2,800',revenue:'$6,420',roi:129,status:'good'},
                    {crop:'Maize Hybrid',season:'Dry 2023',field:'Field M',yield:4.2,water:'Moderate',inputs:'$1,900',revenue:'$4,032',roi:112,status:'good'},
                    {crop:'Chilli Cayenne',season:'Wet 2023',field:'Field K',yield:2.8,water:'Low',inputs:'$1,400',revenue:'$5,040',roi:260,status:'excellent'},
                    {crop:'Cabbage F1',season:'Wet 2023',field:'Field A',yield:28.4,water:'High',inputs:'$2,200',revenue:'$3,408',roi:55,status:'poor'},
                    {crop:'Potato Irish',season:'Dry 2023',field:'Field E',yield:18.2,water:'Moderate',inputs:'$2,600',revenue:'$5,460',roi:110,status:'good'},
                  ].map((r,i) => (
                    <tr key={i} className="border-b border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]">
                      <td className="px-3 py-3 font-extrabold">{r.crop}</td>
                      <td className="px-3 py-3 text-[rgb(var(--c-muted))]">{r.season}</td>
                      <td className="px-3 py-3 text-[rgb(var(--c-muted))]">{r.field}</td>
                      <td className="px-3 py-3 font-bold text-green-600">{r.yield}</td>
                      <td className="px-3 py-3"><Badge color={r.water==='Efficient'||r.water==='Low'?'green':r.water==='High'?'red':'amber'} size="xs">{r.water}</Badge></td>
                      <td className="px-3 py-3 text-red-600 font-bold">{r.inputs}</td>
                      <td className="px-3 py-3 text-green-600 font-bold">{r.revenue}</td>
                      <td className="px-3 py-3 font-extrabold text-blue-600">{r.roi}%</td>
                      <td className="px-3 py-3"><Badge color={r.status==='excellent'?'green':r.status==='good'?'blue':r.status==='poor'?'red':'amber'} size="xs">{r.status}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </DataCard>
        </div>
      )}

      {/* ROI TRACKER TAB */}
      {tab === 'roi' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Overall Farm ROI','142%','green'],['Best Crop ROI','Chilli 260%','teal'],['Total Invested','$89,640','blue'],['Total Return','$148,420','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="💹 ROI by Investment Category">
              <div className="space-y-3">
                {[
                  {category:'Seeds & Planting',invested:'$28,400',returns:'$89,200',roi:214,bar:85},
                  {category:'Fertilizer & Chemicals',invested:'$18,600',returns:'$42,200',roi:127,bar:55},
                  {category:'Irrigation',invested:'$12,400',returns:'$28,800',roi:132,bar:58},
                  {category:'Labour',invested:'$22,100',returns:'$38,600',roi:75,bar:32},
                  {category:'Equipment',invested:'$8,200',returns:'$12,400',roi:51,bar:22},
                ].map(r => (
                  <div key={r.category} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[rgb(var(--c-text))]">{r.category}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-red-500">{r.invested}</span>
                        <span className="text-green-600">{r.returns}</span>
                        <span className="font-extrabold text-blue-600 w-12 text-right">{r.roi}%</span>
                      </div>
                    </div>
                    <ProgressBar value={r.bar} max={100} color={r.roi > 150 ? 'green' : r.roi > 100 ? 'blue' : 'amber'} height="h-2"/>
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="📅 Monthly ROI Trend">
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={[
                  {month:'May',roi:118},{month:'Jun',roi:125},{month:'Jul',roi:130},{month:'Aug',roi:124},
                  {month:'Sep',roi:138},{month:'Oct',roi:142},
                ]}>
                  <defs><linearGradient id="roiGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/><stop offset="95%" stopColor="#22c55e" stopOpacity={0}/></linearGradient></defs>
                  <XAxis dataKey="month" tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <YAxis tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false} unit="%"/>
                  <Tooltip/>
                  <Area type="monotone" dataKey="roi" name="ROI %" stroke="#22c55e" fill="url(#roiGrad)" strokeWidth={2} dot={{r:4}}/>
                </AreaChart>
              </ResponsiveContainer>
            </DataCard>
          </div>
        </div>
      )}

      {/* FIELD BENCHMARKING v10 - Deep Expansion */}
      {tab === 'benchmark_v10' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🏆 Regional Benchmarking — West Africa Network" message="Compare your farm against 2,400+ farms in the Agrifuture network across Nigeria, Ghana, and Côte d'Ivoire. All data is anonymized." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Your Yield/ha','12.4 t','green'],['Network Average','9.8 t/ha','blue'],['You vs Network','+26.5%','teal'],['Percentile Rank','Top 18%','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="🌍 Performance vs Network — Radar">
              <ResponsiveContainer width="100%" height={220}>
                <RadarChart data={mockRadar}>
                  <PolarGrid stroke="rgb(var(--c-border))"/>
                  <PolarAngleAxis dataKey="metric" tick={{fontSize:10,fill:'rgb(var(--c-muted))'}}/>
                  <PolarRadiusAxis domain={[0,100]} tick={{fontSize:8}} axisLine={false}/>
                  <Radar name="Your Farm" dataKey="current" stroke="#22c55e" fill="#22c55e" fillOpacity={0.3} strokeWidth={2}/>
                  <Radar name="Network Avg" dataKey="previous" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.1} strokeWidth={2} strokeDasharray="4 2"/>
                  <Legend iconSize={8} wrapperStyle={{fontSize:10}}/>
                </RadarChart>
              </ResponsiveContainer>
            </DataCard>
            <DataCard title="📊 Metric-by-Metric Comparison">
              <div className="space-y-3">
                {[['Yield per Hectare','12.4 t','9.8 t','+26.5%','green'],['Revenue per Ha','$4,820','$3,640','+32.4%','green'],['Water Use Efficiency','0.82 kg/L','0.61 kg/L','+34.4%','teal'],['Input Cost per Ha','$1,240','$1,420','+12.7%','green'],['Crop Diversity Index','4 crops','2.8 crops','+43%','blue'],['Carbon Intensity','2.1 tCO₂/ha','3.4 tCO₂/ha','-38%','teal']].map(([metric,yours,avg,diff,color]) => (
                  <div key={metric} className="flex items-center justify-between gap-2 text-xs p-2.5 rounded-xl bg-[rgb(var(--c-bg))]">
                    <span className="text-[rgb(var(--c-muted))] w-36 shrink-0">{metric}</span>
                    <span className="font-bold">{yours}</span>
                    <span className="text-[rgb(var(--c-muted))]">{avg} avg</span>
                    <Badge color={color} size="xs">{diff}</Badge>
                  </div>
                ))}
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* ADVANCED KPI BUILDER v10 */}
      {tab === 'kpi_builder' && (
        <div className="space-y-5">
          <DataCard title="🎯 Custom KPI Dashboard" headerRight={<Button size="xs" icon={<Plus className="w-3 h-3"/>} onClick={() => toast.success('KPI builder opened')}>Add KPI</Button>}>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { label:'Revenue per Hectare', value:'$4,820', target:'$5,000', pct:96, trend:[3800,4100,4200,4400,4600,4820], color:'green' },
                { label:'Cost of Production/kg', value:'$0.42', target:'$0.38', pct:88, trend:[0.55,0.52,0.49,0.47,0.44,0.42], color:'blue' },
                { label:'Harvest Efficiency', value:'94.2%', target:'95%', pct:99, trend:[88,89,90,91,92,94], color:'teal' },
                { label:'Water Use Index', value:'0.82', target:'0.90', pct:91, trend:[0.62,0.67,0.71,0.75,0.78,0.82], color:'blue' },
                { label:'Net Profit Margin', value:'34.2%', target:'35%', pct:98, trend:[26,28,30,31,33,34], color:'green' },
                { label:'Soil Health Score', value:'78/100', target:'80/100', pct:97, trend:[65,68,70,72,75,78], color:'amber' },
              ].map(kpi => (
                <KPICard key={kpi.label} label={kpi.label} value={kpi.value} color={kpi.color} sparkline={kpi.trend} target={kpi.target} targetLabel="of target"/>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {/* RISK MATRIX TAB - v10 */}
      {tab === 'risk' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Critical Risks','2','red'],['High Risks','4','amber'],['Medium Risks','6','blue'],['Overall Risk Score','64/100 · Moderate','purple']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="⚠️ Farm Risk Matrix">
              <RiskMatrix risks={[
                { name:'Drought/Water Shortage', likelihood:3, impact:4 },
                { name:'Pest Outbreak', likelihood:4, impact:3 },
                { name:'Price Collapse', likelihood:2, impact:4 },
                { name:'Equipment Failure', likelihood:2, impact:3 },
                { name:'Staff Turnover', likelihood:3, impact:2 },
                { name:'Disease Outbreak', likelihood:2, impact:4 },
                { name:'Flooding', likelihood:1, impact:4 },
                { name:'Input Price Spike', likelihood:4, impact:2 },
              ]}/>
              <div className="flex gap-3 mt-3 text-[9px]">
                {[['bg-red-600','Critical'],['bg-amber-500','High'],['bg-yellow-400','Medium'],['bg-green-400','Low']].map(([c,l]) => (
                  <div key={l} className="flex items-center gap-1"><div className={`w-3 h-3 rounded ${c}`}/>{l}</div>
                ))}
              </div>
            </DataCard>
            <DataCard title="📋 Risk Register — Active Risks">
              <div className="space-y-3">
                {[
                  { risk:'Drought — Field E', category:'Climate', severity:'critical', mitigation:'Drip irrigation installed. Rainwater tanks at 40%.', owner:'Farm Manager', status:'active' },
                  { risk:'Aphid Outbreak Spread', category:'Pest', severity:'high', mitigation:'Systemic insecticide applied Field M. Monitoring Field K.', owner:'Crop Officer', status:'monitoring' },
                  { risk:'Rice Price Decline (Oct)', category:'Market', severity:'high', mitigation:'Forward contract with Olam for 40% of harvest.', owner:'Farm Owner', status:'mitigated' },
                  { risk:'John Deere Breakdown', category:'Equipment', severity:'medium', mitigation:'Service scheduled Oct 18. Spare parts ordered.', owner:'Equipment Manager', status:'planned' },
                  { risk:'NGN Exchange Volatility', category:'Financial', severity:'medium', mitigation:'USD invoicing for export orders. FX hedge in place.', owner:'Finance Officer', status:'active' },
                ].map(r => (
                  <div key={r.risk} className="p-3 rounded-xl bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))]">
                    <div className="flex items-start justify-between mb-1">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-extrabold text-xs">{r.risk}</p>
                          <Badge color={r.severity==='critical'?'red':r.severity==='high'?'orange':r.severity==='medium'?'amber':'gray'} size="xs">{r.severity}</Badge>
                        </div>
                        <p className="text-[9px] text-[rgb(var(--c-muted))]">{r.category} · Owner: {r.owner}</p>
                      </div>
                      <Badge color={r.status==='mitigated'?'green':r.status==='monitoring'?'blue':'gray'} size="xs">{r.status}</Badge>
                    </div>
                    <p className="text-[10px] text-[rgb(var(--c-muted))]">🛡 {r.mitigation}</p>
                  </div>
                ))}
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* WATER ANALYTICS TAB - v10 */}
      {tab === 'water_analytics' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Total Water Used','48,200 L/day','blue'],['Water Efficiency','0.82 kg/L','teal'],['Cost per m³','$0.12','green'],['Waste Reduction','↓ 18% vs 2022','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="💧 Water Usage by Field — Monthly Trend">
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={[
                  {month:'May',fx:8200,fm:6400,fz:9100,fk:7200},{month:'Jun',fx:7800,fm:6100,fz:8900,fk:6800},
                  {month:'Jul',fx:9100,fm:7200,fz:10200,fk:8100},{month:'Aug',fx:8600,fm:6800,fz:9800,fk:7600},
                  {month:'Sep',fx:7400,fm:5900,fz:8400,fk:6400},{month:'Oct',fx:8200,fm:6200,fz:9100,fk:7100},
                ]}>
                  <XAxis dataKey="month" tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <YAxis tickFormatter={v=>`${v/1000}k`} tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                  <Tooltip formatter={(v,n)=>[`${v.toLocaleString()} L`,n]}/>
                  <Legend iconSize={8} wrapperStyle={{fontSize:10}}/>
                  <Bar dataKey="fx" name="Field X" fill="#3b82f6" stackId="a" radius={[0,0,0,0]}/>
                  <Bar dataKey="fm" name="Field M" fill="#06b6d4" stackId="a"/>
                  <Bar dataKey="fz" name="Field Z" fill="#0ea5e9" stackId="a"/>
                  <Bar dataKey="fk" name="Field K" fill="#93c5fd" stackId="a" radius={[4,4,0,0]}/>
                </BarChart>
              </ResponsiveContainer>
            </DataCard>
            <DataCard title="📊 Water Efficiency Index per Crop">
              <div className="space-y-3 mt-2">
                {[
                  { crop:'Rice', usage:18200, yield_kg:5600, efficiency:0.31, benchmark:0.28, unit:'kg/L' },
                  { crop:'Cabbage', usage:8400, yield_kg:9200, efficiency:1.10, benchmark:0.95, unit:'kg/L' },
                  { crop:'Chilli', usage:4200, yield_kg:3800, efficiency:0.90, benchmark:0.80, unit:'kg/L' },
                  { crop:'Potato', usage:6800, yield_kg:7400, efficiency:1.09, benchmark:1.00, unit:'kg/L' },
                ].map(c => (
                  <div key={c.crop} className="p-3 rounded-xl bg-[rgb(var(--c-bg))]">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-extrabold text-xs">{c.crop}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-blue-600">{c.efficiency} kg/L</span>
                        <Badge color={c.efficiency >= c.benchmark ? 'green' : 'red'} size="xs">{c.efficiency >= c.benchmark ? '✓ Above' : '↓ Below'} benchmark</Badge>
                      </div>
                    </div>
                    <div className="flex justify-between text-[10px] text-[rgb(var(--c-muted))] mb-1">
                      <span>Used: {c.usage.toLocaleString()} L</span><span>Yield: {c.yield_kg.toLocaleString()} kg</span><span>Benchmark: {c.benchmark}</span>
                    </div>
                    <ProgressBar value={c.efficiency} max={1.5} color={c.efficiency >= c.benchmark ? 'blue' : 'red'} height="h-1.5"/>
                  </div>
                ))}
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {/* LABOUR ANALYTICS TAB - v10 */}
      {tab === 'labour' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Total Workers','18 active','green'],['Labour Cost/Ha','$220/ha','blue'],['Productivity Index','84/100','teal'],['Overtime Hours','42h this month','amber']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="👷 Labour Cost vs Output by Department">
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={[
                  {dept:'Field Ops',cost:4200,output:88},{dept:'Irrigation',cost:1800,output:82},{dept:'Pest Control',cost:1200,output:91},
                  {dept:'Harvest',cost:3600,output:94},{dept:'Equipment',cost:2100,output:78},{dept:'Admin',cost:1400,output:72},
                ]} layout="vertical">
                  <XAxis type="number" tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false}/>
                  <YAxis dataKey="dept" type="category" tick={{fontSize:10,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false} width={80}/>
                  <Tooltip/>
                  <Legend iconSize={8} wrapperStyle={{fontSize:10}}/>
                  <Bar dataKey="cost" name="Labour Cost ($)" fill="#ef4444" radius={[0,4,4,0]} barSize={10}/>
                  <Bar dataKey="output" name="Productivity Score" fill="#22c55e" radius={[0,4,4,0]} barSize={10}/>
                </BarChart>
              </ResponsiveContainer>
            </DataCard>
            <DataCard title="📋 Worker Performance Scorecard">
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead><tr className="border-b border-[rgb(var(--c-border))]">
                    {['Worker','Role','Tasks Done','Attendance','Score'].map(h => <th key={h} className="px-2 py-2 text-left font-extrabold text-[10px] text-[rgb(var(--c-muted))] uppercase">{h}</th>)}
                  </tr></thead>
                  <tbody className="divide-y divide-[rgb(var(--c-border))]">
                    {[
                      {name:'Chukwudi Eze',role:'Field Lead',tasks:42,attend:'98%',score:96},
                      {name:'Fatima Bello',role:'Irrigation Tech',tasks:38,attend:'96%',score:92},
                      {name:'James Okafor',role:'Pest Scout',tasks:31,attend:'100%',score:91},
                      {name:'Aisha Musa',role:'Harvest Coord',tasks:54,attend:'94%',score:88},
                      {name:'David Nwosu',role:'Equipment Op',tasks:29,attend:'90%',score:82},
                      {name:'Grace Adeleke',role:'Farm Asst',tasks:24,attend:'88%',score:76},
                    ].map(w => (
                      <tr key={w.name} className="hover:bg-[rgb(var(--c-bg))] transition">
                        <td className="px-2 py-2 font-bold">{w.name}</td>
                        <td className="px-2 py-2 text-[rgb(var(--c-muted))]">{w.role}</td>
                        <td className="px-2 py-2 text-center font-bold">{w.tasks}</td>
                        <td className="px-2 py-2 text-center">{w.attend}</td>
                        <td className="px-2 py-2"><div className="flex items-center gap-2"><ProgressBar value={w.score} max={100} color={w.score>=90?'green':w.score>=80?'blue':'amber'} height="h-1.5" className="flex-1"/><span className="font-extrabold text-[10px] w-6">{w.score}</span></div></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </DataCard>
          </div>
        </div>
      )}
      {tab === 'crop_intelligence' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="🌾 Crop Intelligence Analytics" message="Deep analysis of crop variety performance, genetic potential vs actual yield, and variety selection recommendations for next season." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Top Variety','FARO 44 Rice','green'],['Best ROI Crop','Chilli F1 Hybrid','teal'],['Yield Gap (avg)','18% below potential','amber'],['Varieties Tested','12 this season','blue']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <DataCard title="📊 Variety Performance Comparison">
              <div className="space-y-3">
                {[
                  { variety:'FARO 44 (Rice)', trial_yield:6.8, actual:5.2, potential:8.0, gap:39, field:'Field X', notes:'Irrigation constraint limiting yield', best:true },
                  { variety:'FARO 52 (Rice)', trial_yield:7.2, actual:4.8, potential:8.4, gap:43, field:'Field M (trial 0.2ha)', notes:'More input-responsive. Consider expanding.', best:false },
                  { variety:'Chilli F1 Hybrid 12', trial_yield:4.2, actual:3.8, potential:4.5, gap:16, field:'Field K', notes:'Near-optimal performance. Best chilli variety.', best:true },
                  { variety:'Cabbage KK Cross F1', trial_yield:25, actual:22, potential:28, gap:21, field:'Field Z', notes:'Head size excellent. Weight slightly below trial.', best:true },
                  { variety:'SAMMAZ 15 (Maize)', trial_yield:5.4, actual:4.2, potential:6.0, gap:30, field:'Field E', notes:'Water stress early season impacted germination.', best:false },
                ].map(v => (
                  <div key={v.variety} className={`p-3.5 rounded-2xl border ${v.best ? 'border-green-200 bg-green-50/10' : 'border-[rgb(var(--c-border))]'}`}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <p className="font-extrabold text-xs">{v.variety}</p>
                        {v.best && <Badge color="green" size="xs">✓ Best performer</Badge>}
                      </div>
                      <Badge color={v.gap < 20 ? 'green' : v.gap < 35 ? 'amber' : 'red'} size="xs">{v.gap}% yield gap</Badge>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-[9px] mb-2">
                      <div className="text-center"><p className="text-[rgb(var(--c-muted))]">Actual</p><p className="font-extrabold text-lg text-blue-600">{v.actual}</p></div>
                      <div className="text-center"><p className="text-[rgb(var(--c-muted))]">Trial avg</p><p className="font-bold">{v.trial_yield}</p></div>
                      <div className="text-center"><p className="text-[rgb(var(--c-muted))]">Potential</p><p className="font-bold text-green-600">{v.potential}</p></div>
                    </div>
                    <p className="text-[9px] text-[rgb(var(--c-muted))]">💡 {v.notes}</p>
                  </div>
                ))}
              </div>
            </DataCard>
            <DataCard title="🌱 Next Season Variety Recommendations">
              <div className="space-y-3">
                <div className="p-3.5 bg-blue-50 dark:bg-blue-900/10 border border-blue-200 rounded-2xl">
                  <p className="font-extrabold text-blue-700 dark:text-blue-400 text-sm mb-3">🤖 AI Recommendations for 2023/24 Season</p>
                  {[
                    { crop:'Rice', current:'FARO 44', recommended:'FARO 57', reason:'FARO 57 shows 15% higher yield potential in similar conditions. Better drought tolerance.', confidence:82 },
                    { crop:'Chilli', current:'F1 Hybrid 12', recommended:'F1 Hybrid 12 (continue)', reason:'Best performance in Nigeria West-Central conditions. No change recommended.', confidence:91 },
                    { crop:'Maize', current:'SAMMAZ 15', recommended:'SAMMAZ 55', reason:'SAMMAZ 55 is 20% higher yielding and more water-use-efficient. Better for Field E.', confidence:78 },
                    { crop:'New crop', current:'Not grown', recommended:'Moringa (Field A)', reason:'High value ₦8,000/kg powder. 6-month return. Suits Field A soil profile.', confidence:74 },
                  ].map(r => (
                    <div key={r.crop} className="mb-3 p-3 bg-white dark:bg-white/5 rounded-xl border border-blue-100">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-extrabold text-xs text-blue-800 dark:text-blue-300">{r.crop}</p>
                        <Badge color="blue" size="xs">{r.confidence}% confidence</Badge>
                      </div>
                      <p className="text-[10px]"><span className="text-[rgb(var(--c-muted))]">Now: </span><span className="line-through">{r.current}</span> → <span className="font-bold text-green-600">{r.recommended}</span></p>
                      <p className="text-[9px] text-[rgb(var(--c-muted))] mt-1">{r.reason}</p>
                    </div>
                  ))}
                </div>
              </div>
            </DataCard>
          </div>
        </div>
      )}

      {tab === 'market_analytics' && (
        <div className="space-y-5">
          <AlertBanner type="info" title="📈 Market Analytics Dashboard" message="Understand market demand trends, price cycles, and selling timing to maximize your revenue per kilogram." dismissible/>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[['Revenue per kg (Rice)','₦4,840/bag avg','green'],['Best Month to Sell','February (rice)','teal'],['Price Volatility','Medium ±14%','amber'],['Export Premium','28% vs local','blue']].map(([l,v,c]) => <StatCard key={l} label={l} value={v} color={c}/>)}
          </div>
          <DataCard title="💰 Price Cycle Analysis — Sell at the Right Time">
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={[
                {m:'Jan',rice:5200,tomato:18000,chilli:2800},{m:'Feb',rice:5600,tomato:14000,chilli:2400},{m:'Mar',rice:5000,tomato:9000,chilli:2200},
                {m:'Apr',rice:4600,tomato:6000,chilli:2000},{m:'May',rice:4200,tomato:4000,chilli:1800},{m:'Jun',rice:3800,tomato:3200,chilli:1600},
                {m:'Jul',rice:3600,tomato:2800,chilli:1400},{m:'Aug',rice:3800,tomato:3400,chilli:1600},{m:'Sep',rice:4200,tomato:5200,chilli:2000},
                {m:'Oct',rice:4800,tomato:8400,chilli:2400},{m:'Nov',rice:5000,tomato:12000,chilli:2600},{m:'Dec',rice:5400,tomato:18400,chilli:3200},
              ]}>
                <XAxis dataKey="m" tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fontSize:9,fill:'rgb(var(--c-muted))'}} axisLine={false} tickLine={false}/>
                <Tooltip formatter={(v,n) => ['₦'+v.toLocaleString()+'/'+( n==='rice'?'50kg bag':n==='tomato'?'crate':'kg'),n]}/>
                <Legend iconSize={8} wrapperStyle={{fontSize:9}}/>
                <Line type="monotone" dataKey="rice" name="Rice (₦/50kg bag)" stroke="#f59e0b" strokeWidth={2.5} dot={false}/>
                <Line type="monotone" dataKey="tomato" name="Tomato (₦/crate)" stroke="#ef4444" strokeWidth={2} dot={false}/>
                <Line type="monotone" dataKey="chilli" name="Chilli (₦/kg)" stroke="#8b5cf6" strokeWidth={2} dot={false}/>
              </LineChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-3 gap-3 mt-3">
              {[
                { crop:'🌾 Rice', best:'Jan–Feb, Dec', worst:'Jul–Aug', strategy:'Store Sep harvest, sell Jan–Feb for +47% premium' },
                { crop:'🍅 Tomato', best:'Nov–Jan, Mar', worst:'Jun–Aug', strategy:'Target festive season Nov–Jan for peak ₦18,000/crate' },
                { crop:'🌶 Chilli', best:'Dec–Jan', worst:'Jun–Sep', strategy:'Dry and store Jul harvest for Dec/Jan premium +78%' },
              ].map(s => (
                <div key={s.crop} className="p-3 bg-[rgb(var(--c-bg))] rounded-xl border text-[9px]">
                  <p className="font-extrabold mb-1">{s.crop}</p>
                  <p><span className="text-green-600 font-bold">Best: </span>{s.best}</p>
                  <p><span className="text-red-500 font-bold">Worst: </span>{s.worst}</p>
                  <p className="text-[rgb(var(--c-muted))] mt-1">💡 {s.strategy}</p>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}


    </div>
  );
}
  { month: 'Jan', revenue: 5200, expense: 2800, profit: 2400 }, { month: 'Feb', revenue: 4100, expense: 3100, profit: 1000 },
  { month: 'Mar', revenue: 6800, expense: 3400, profit: 3400 }, { month: 'Apr', revenue: 7200, expense: 3200, profit: 4000 },
  { month: 'May', revenue: 9400, expense: 4100, profit: 5300 }, { month: 'Jun', revenue: 8100, expense: 3800, profit: 4300 },
  { month: 'Jul', revenue: 7600, expense: 3500, profit: 4100 }, { month: 'Aug', revenue: 6900, expense: 3300, profit: 3600 },
  { month: 'Sep', revenue: 8800, expense: 3900, profit: 4900 }, { month: 'Oct', revenue: 10200, expense: 4400, profit: 5800 },
  { month: 'Nov', revenue: 7400, expense: 3700, profit: 3700 }, { month: 'Dec', revenue: 5900, expense: 2900, profit: 3000 },
];
const mockRadar = [
  { metric: 'Yield', current: 88, previous: 74 }, { metric: 'Water Use', current: 82, previous: 68 },
  { metric: 'Soil Health', current: 75, previous: 70 }, { metric: 'Pest Control', current: 91, previous: 80 },
  { metric: 'Labour Eff.', current: 79, previous: 72 }, { metric: 'Profitability', current: 84, previous: 65 },
];
const mockFieldPerformance = [
  { field: 'Field X', score: 92 }, { field: 'Field K', score: 87 }, { field: 'Field Z', score: 81 },
  { field: 'Field M', score: 76 }, { field: 'Field E', score: 68 }, { field: 'Field A', score: 55 },
];
const mockCropRevenue = [
  { crop: 'Rice', value: 32400, pct: 38 }, { crop: 'Chilli', value: 22400, pct: 26 },
  { crop: 'Cabbage', value: 14800, pct: 17 }, { crop: 'Maize', value: 10200, pct: 12 }, { crop: 'Other', value: 6400, pct: 7 },
];
const mockYieldByMonth = [
  { month: 'Jan', rice: 0, maize: 0, tomato: 2 }, { month: 'Feb', rice: 0, maize: 0, tomato: 3 },
  { month: 'Mar', rice: 12, maize: 8, tomato: 4 }, { month: 'Apr', rice: 18, maize: 12, tomato: 5 },
  { month: 'May', rice: 22, maize: 15, tomato: 6 }, { month: 'Jun', rice: 20, maize: 14, tomato: 5 },
  { month: 'Jul', rice: 16, maize: 10, tomato: 4 }, { month: 'Aug', rice: 14, maize: 8, tomato: 3 },
  { month: 'Sep', rice: 18, maize: 12, tomato: 5 }, { month: 'Oct', rice: 24, maize: 16, tomato: 7 },
  { month: 'Nov', rice: 20, maize: 14, tomato: 6 }, { month: 'Dec', rice: 8, maize: 5, tomato: 2 },
];
const mockFieldYield = [
  { field: 'Field X', actual: 12.4, target: 11.0 }, { field: 'Field K', actual: 10.8, target: 10.5 },
  { field: 'Field Z', actual: 9.2, target: 10.0 }, { field: 'Field M', actual: 11.6, target: 11.0 },
  { field: 'Field E', actual: 7.4, target: 9.0 }, { field: 'Field A', actual: 8.8, target: 8.5 },
];
const mockYoYYield = [
  { crop: 'Rice', lastYear: 68, thisYear: 82 }, { crop: 'Maize', lastYear: 45, thisYear: 52 },
  { crop: 'Tomato', lastYear: 18, thisYear: 24 }, { crop: 'Cassava', lastYear: 55, thisYear: 62 }, { crop: 'Chilli', lastYear: 12, thisYear: 16 },
];
const mockCropFinancials = [
  { crop: 'Rice', revenue: 32400, cost: 18200 }, { crop: 'Chilli', revenue: 22400, cost: 9800 },
  { crop: 'Cabbage', revenue: 14800, cost: 7200 }, { crop: 'Maize', revenue: 10200, cost: 6100 }, { crop: 'Cassava', revenue: 6400, cost: 3800 },
];
const mockMarginTrend = [
  { month: 'Jan', margin: 28 }, { month: 'Feb', margin: 22 }, { month: 'Mar', margin: 32 }, { month: 'Apr', margin: 36 },
  { month: 'May', margin: 38 }, { month: 'Jun', margin: 35 }, { month: 'Jul', margin: 33 }, { month: 'Aug', margin: 31 },
  { month: 'Sep', margin: 37 }, { month: 'Oct', margin: 40 }, { month: 'Nov', margin: 36 }, { month: 'Dec', margin: 34 },
];
const mockPredictions = [
  { title: 'Rice Yield — Field X', value: '24.8 tonnes', description: 'Expected harvest between Oct 15–22. Weather and soil conditions are favorable. Above average yield projected.', confidence: 87, date: 'Oct 15–22, 2023' },
  { title: 'Pest Risk — Stemborer', value: 'HIGH (78%)', description: 'Stemborer activity forecast for Field M based on humidity, temperature patterns, and neighboring field reports.', confidence: 82, date: 'Next 3–7 days' },
  { title: 'Irrigation Need — Field Z', value: '180L/ha/day', description: 'Dry spell predicted. AI recommends increasing drip irrigation to 180L/ha/day starting Thursday to prevent water stress.', confidence: 79, date: 'Next 5 days' },
  { title: 'Market Price — Rice', value: '₦335/bag', description: 'Rice prices expected to rise 4.7% over next 30 days due to supply constraints ahead of festive season.', confidence: 74, date: 'Next 30 days' },
  { title: 'Soil pH Shift — Field E', value: 'Drop to 5.8', description: 'Continuous fertilizer use may drop Field E soil pH below 6.0. Recommend lime application before next planting.', confidence: 71, date: 'Next 45 days' },
  { title: 'Equipment Failure Risk', value: 'Irrigation Pump', description: 'The Field Z irrigation pump shows wear patterns consistent with bearing failure. Service within 3 weeks recommended.', confidence: 68, date: '2–3 weeks' },
];
const mockForecast = [
  { month: 'Jan', actual: 2, forecast: null, lower: 1.5, upper: 2.8 }, { month: 'Feb', actual: 3, forecast: null, lower: 2.4, upper: 3.6 },
  { month: 'Mar', actual: 24, forecast: null, lower: 20, upper: 28 }, { month: 'Apr', actual: 35, forecast: null, lower: 30, upper: 40 },
  { month: 'May', actual: 43, forecast: null, lower: 38, upper: 48 }, { month: 'Jun', actual: 39, forecast: null, lower: 34, upper: 44 },
  { month: 'Jul', actual: 30, forecast: null, lower: 26, upper: 34 }, { month: 'Aug', actual: null, forecast: 28, lower: 23, upper: 33 },
  { month: 'Sep', actual: null, forecast: 35, lower: 29, upper: 41 }, { month: 'Oct', actual: null, forecast: 47, lower: 40, upper: 54 },
  { month: 'Nov', actual: null, forecast: 40, lower: 34, upper: 46 }, { month: 'Dec', actual: null, forecast: 15, lower: 11, upper: 19 },
];
const mockCarbonMonthly = [
  { month: 'Jan', emission: 4.2, target: 3.8 }, { month: 'Feb', emission: 3.8, target: 3.8 }, { month: 'Mar', emission: 5.1, target: 4.2 },
  { month: 'Apr', emission: 4.9, target: 4.2 }, { month: 'May', emission: 5.8, target: 4.5 }, { month: 'Jun', emission: 5.2, target: 4.5 },
  { month: 'Jul', emission: 4.6, target: 4.2 }, { month: 'Aug', emission: 4.1, target: 4.0 }, { month: 'Sep', emission: 4.8, target: 4.0 },
  { month: 'Oct', emission: 5.4, target: 4.2 }, { month: 'Nov', emission: 4.7, target: 4.0 }, { month: 'Dec', emission: 3.9, target: 3.8 },
];
