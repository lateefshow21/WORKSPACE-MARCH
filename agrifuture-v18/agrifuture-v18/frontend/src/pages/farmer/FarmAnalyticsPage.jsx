import { useState, useEffect } from 'react';
import { DataCard, KPICard, Badge } from '../../components/ui/index.jsx';
import { AreaChart, Area, BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';

const api = (url) => {
  const t = localStorage.getItem('agri_token');
  return fetch(url, { headers: { Authorization: `Bearer ${t}` } }).then(r => r.json()).catch(() => ({}));
};

const MONTHLY = [
  { m: 'May', revenue: 1248000, orders: 8, margin: 42 }, { m: 'Jun', revenue: 1680000, orders: 11, margin: 44 },
  { m: 'Jul', revenue: 1456000, orders: 9, margin: 41 }, { m: 'Aug', revenue: 2184000, orders: 14, margin: 45 },
  { m: 'Sep', revenue: 1920000, orders: 12, margin: 43 }, { m: 'Oct', revenue: 2592000, orders: 16, margin: 47 },
];
const CROPS = [
  { crop: 'Rice FARO 44', costPerKg: 2800, sellPerKg: 4800, margin: 41.7, volumeKg: 800, profit: 1600000, roi: 71.4 },
  { crop: 'Dried Red Chilli', costPerKg: 1100, sellPerKg: 2400, margin: 54.2, volumeKg: 1200, profit: 1560000, roi: 118 },
  { crop: 'Moringa Powder', costPerKg: 1450, sellPerKg: 3800, margin: 61.8, volumeKg: 150, profit: 352500, roi: 162 },
  { crop: 'Irish Potato', costPerKg: 480, sellPerKg: 750, margin: 36, volumeKg: 600, profit: 162000, roi: 56 },
];
const BUYERS = [
  { name: 'FoodMart PLC', totalSpend: 2400000, orders: 12, avgOrder: 200000, lastOrder: '2024-10-15', repeatPurchases: 8, status: 'vip' },
  { name: "Mama's Kitchen", totalSpend: 540000, orders: 6, avgOrder: 90000, lastOrder: '2024-10-10', repeatPurchases: 4, status: 'active' },
  { name: 'Kano Wholesale Ltd', totalSpend: 1056000, orders: 4, avgOrder: 264000, lastOrder: '2024-10-12', repeatPurchases: 2, status: 'active' },
  { name: 'SpiceWorld Export', totalSpend: 720000, orders: 3, avgOrder: 240000, lastOrder: '2024-10-08', repeatPurchases: 1, status: 'inactive' },
];
const RADAR_DATA = [
  { metric: 'Revenue', value: 85 }, { metric: 'Fulfillment', value: 94 }, { metric: 'Rating', value: 98 },
  { metric: 'On-Time', value: 87 }, { metric: 'Margin', value: 75 }, { metric: 'Retention', value: 68 },
];
const CROP_COLORS = ['#10b981', '#f59e0b', '#3b82f6', '#8b5cf6'];

export default function FarmAnalyticsPage() {
  const [tab, setTab] = useState('performance');
  const [data, setData] = useState({ kpis: { fulfillmentRate: 94.2, onTimeDelivery: 87.4, disputeRate: 1.4, avgRating: 4.9, avgOrderValue: 162000 } });

  useEffect(() => {
    api('/api/farm-analytics/performance').then(r => { if (r.data) setData(r.data); });
  }, []);

  const totalRevenue6m = MONTHLY.reduce((s, m) => s + m.revenue, 0);
  const avgMargin = Math.round(MONTHLY.reduce((s, m) => s + m.margin, 0) / MONTHLY.length);
  const growth = Math.round(((MONTHLY[5].revenue - MONTHLY[4].revenue) / MONTHLY[4].revenue) * 100);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">📊 Farm Analytics</h1><p className="text-sm text-[rgb(var(--c-muted))]">Deep performance insights · Crop profitability · Buyer behaviour</p></div>

      <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-3xl p-6 text-white">
        <p className="text-sm font-semibold opacity-80 mb-1">Total Revenue (6 months)</p>
        <p className="text-5xl font-black mb-2">₦{(totalRevenue6m / 1000000).toFixed(2)}M</p>
        <div className="flex gap-6 text-sm flex-wrap">
          {[['Avg Margin', `${avgMargin}%`], ['MoM Growth', `+${growth}%`], ['Avg Order', `₦${(data.kpis?.avgOrderValue || 162000).toLocaleString()}`], ['Fulfillment', `${data.kpis?.fulfillmentRate || 94.2}%`]].map(([k, v]) => (
            <div key={k}><p className="opacity-70 text-xs">{k}</p><p className="font-bold">{v}</p></div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Avg Rating" value={`⭐ ${data.kpis?.avgRating || 4.9}`} icon="⭐" color="amber" subtitle="Buyer ratings" />
        <KPICard title="On-Time Delivery" value={`${data.kpis?.onTimeDelivery || 87.4}%`} icon="⏰" color="blue" trendValue="+2.1pp" trend="up" />
        <KPICard title="Dispute Rate" value={`${data.kpis?.disputeRate || 1.4}%`} icon="⚖️" color="teal" trendValue="-0.2pp" trend="up" />
        <KPICard title="Fulfillment Rate" value={`${data.kpis?.fulfillmentRate || 94.2}%`} icon="✅" color="green" />
      </div>

      <div className="flex gap-1.5 flex-wrap">
        {[['performance', '📈 Performance'], ['profitability', '💰 Crop Profitability'], ['buyers', '👥 Buyer Insights'], ['radar', '🎯 Score Card']].map(([v, l]) => (
          <button key={v} onClick={() => setTab(v)} className={`px-3 py-1.5 text-xs font-bold rounded-xl transition ${tab === v ? 'bg-green-600 text-white' : 'border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>{l}</button>
        ))}
      </div>

      {tab === 'performance' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <DataCard title="📈 Revenue & Margin Trend" className="lg:col-span-2">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={MONTHLY}>
                <defs><linearGradient id="revg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.3} /><stop offset="95%" stopColor="#10b981" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)" />
                <XAxis dataKey="m" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis yAxisId="left" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `₦${(v / 1000000).toFixed(1)}M`} />
                <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `${v}%`} domain={[30, 55]} />
                <Tooltip formatter={(v, n) => [n === 'Margin' ? `${v}%` : `₦${Number(v).toLocaleString()}`, n]} contentStyle={{ borderRadius: '12px', fontSize: '11px' }} />
                <Area yAxisId="left" type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={3} fill="url(#revg)" name="Revenue" />
                <Line yAxisId="right" type="monotone" dataKey="margin" stroke="#f59e0b" strokeWidth={2} dot={false} name="Margin" />
              </AreaChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="📦 Orders Per Month">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={MONTHLY}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)" />
                <XAxis dataKey="m" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '10px' }} />
                <Bar dataKey="orders" fill="#10b981" radius={[6, 6, 0, 0]} name="Orders" />
              </BarChart>
            </ResponsiveContainer>
          </DataCard>
        </div>
      )}

      {tab === 'profitability' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="💰 Crop Profit Comparison">
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={CROPS} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)" />
                <XAxis type="number" tick={{ fontSize: 9 }} axisLine={false} tickLine={false} tickFormatter={v => `₦${(v / 1000000).toFixed(1)}M`} />
                <YAxis type="category" dataKey="crop" tick={{ fontSize: 9 }} axisLine={false} tickLine={false} width={100} />
                <Tooltip formatter={v => [`₦${Number(v).toLocaleString()}`, 'Net Profit']} contentStyle={{ borderRadius: '12px', fontSize: '11px' }} />
                <Bar dataKey="profit" radius={[0, 6, 6, 0]}>{CROPS.map((_, i) => <Cell key={i} fill={CROP_COLORS[i]} />)}</Bar>
              </BarChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="📊 Crop ROI & Margin Breakdown">
            <div className="space-y-4 pt-2">
              {CROPS.map((c, i) => (
                <div key={c.crop}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <div className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: CROP_COLORS[i] }} /><span className="font-bold">{c.crop}</span></div>
                    <div className="text-right text-xs"><span className="font-extrabold" style={{ color: CROP_COLORS[i] }}>ROI {c.roi}%</span><span className="text-[rgb(var(--c-muted))] ml-2">Margin {c.margin}%</span></div>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-[10px]">
                    {[['Cost/kg', `₦${c.costPerKg.toLocaleString()}`], ['Sell/kg', `₦${c.sellPerKg.toLocaleString()}`], ['Net Profit', `₦${(c.profit / 1000).toFixed(0)}K`]].map(([k, v]) => (
                      <div key={k} className="bg-[rgb(var(--c-bg))] rounded-lg p-1.5 text-center"><p className="text-[rgb(var(--c-muted))]">{k}</p><p className="font-extrabold">{v}</p></div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'buyers' && (
        <DataCard title="👥 Buyer Performance Breakdown">
          <div className="space-y-4">
            {BUYERS.map((b, i) => (
              <div key={b.name} className={`p-4 rounded-2xl border-2 ${b.status === 'vip' ? 'border-amber-200 dark:border-amber-900/40 bg-amber-50 dark:bg-amber-900/10' : b.status === 'inactive' ? 'border-[rgb(var(--c-border))] opacity-60' : 'border-[rgb(var(--c-border))]'}`}>
                <div className="flex items-start justify-between flex-wrap gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-extrabold">{b.name}</p>
                      <Badge color={b.status === 'vip' ? 'amber' : b.status === 'inactive' ? 'gray' : 'green'} size="xs">{b.status === 'vip' ? '⭐ VIP' : b.status}</Badge>
                    </div>
                    <p className="text-xs text-[rgb(var(--c-muted))]">Last order: {b.lastOrder} · {b.repeatPurchases} repeat purchases</p>
                  </div>
                  <div className="text-right"><p className="text-xl font-extrabold text-green-600">₦{(b.totalSpend / 1000000).toFixed(2)}M</p><p className="text-[10px] text-[rgb(var(--c-muted))]">{b.orders} orders</p></div>
                </div>
                <div className="grid grid-cols-2 gap-3 mt-3">
                  <div><div className="flex justify-between text-[9px] text-[rgb(var(--c-muted))] mb-0.5"><span>Avg order value</span><span className="font-bold">₦{b.avgOrder.toLocaleString()}</span></div><div className="w-full bg-[rgb(var(--c-bg))] rounded-full h-1.5"><div className="h-1.5 rounded-full bg-green-500" style={{ width: `${Math.min(100, (b.avgOrder / 300000) * 100)}%` }} /></div></div>
                  <div><div className="flex justify-between text-[9px] text-[rgb(var(--c-muted))] mb-0.5"><span>Loyalty score</span><span className="font-bold">{b.repeatPurchases}/{b.orders}</span></div><div className="w-full bg-[rgb(var(--c-bg))] rounded-full h-1.5"><div className="h-1.5 rounded-full bg-blue-500" style={{ width: `${(b.repeatPurchases / b.orders) * 100}%` }} /></div></div>
                </div>
              </div>
            ))}
          </div>
        </DataCard>
      )}

      {tab === 'radar' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="🎯 Farm Performance Score Card">
            <ResponsiveContainer width="100%" height={280}>
              <RadarChart data={RADAR_DATA}>
                <PolarGrid stroke="rgba(0,0,0,0.08)" />
                <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11, fontWeight: 700 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 9 }} />
                <Radar name="Score" dataKey="value" stroke="#10b981" fill="#10b981" fillOpacity={0.3} strokeWidth={2} />
                <Tooltip formatter={v => [`${v}/100`, 'Score']} contentStyle={{ borderRadius: '12px', fontSize: '11px' }} />
              </RadarChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="📋 Score Details vs Industry">
            <div className="space-y-3 pt-2">
              {[['Revenue Growth', '108%', '60%', 'green'], ['Fulfillment Rate', '94.2%', '84.5%', 'green'], ['On-Time Delivery', '87.4%', '79.2%', 'green'], ['Avg Rating', '4.9 / 5', '4.1 / 5', 'amber'], ['Dispute Rate', '1.4%', '3.8%', 'teal'], ['Buyer Retention', '68%', '52%', 'blue']].map(([m, mine, industry, c]) => (
                <div key={m} className="flex items-center justify-between p-2.5 rounded-xl bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))]">
                  <span className="text-xs font-semibold">{m}</span>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="text-[rgb(var(--c-muted))]">{industry}</span>
                    <span className="text-[rgb(var(--c-muted))]">→</span>
                    <span className={`font-extrabold ${c === 'green' ? 'text-green-600' : c === 'amber' ? 'text-amber-600' : c === 'teal' ? 'text-teal-600' : 'text-blue-600'}`}>{mine} ✅</span>
                  </div>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}
    </div>
  );
}
