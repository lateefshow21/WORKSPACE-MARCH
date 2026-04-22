import { useState, useEffect } from 'react';
import { DataCard, KPICard, Badge } from '../../components/ui/index.jsx';
import { AreaChart, Area, BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend } from 'recharts';

const api = (url) => { const t = localStorage.getItem('agri_token'); return fetch(url, { headers: { Authorization: `Bearer ${t}` } }).then(r => r.json()).catch(() => ({})); };

const MONTHLY = [{ m: 'May', spend: 712000, orders: 4 }, { m: 'Jun', spend: 980000, orders: 6 }, { m: 'Jul', spend: 856000, orders: 5 }, { m: 'Aug', spend: 1340000, orders: 8 }, { m: 'Sep', spend: 1248000, orders: 7 }, { m: 'Oct', spend: 1650000, orders: 9 }];
const BY_CAT = [{ cat: 'Grain', spend: 2880000, pct: 49.8, color: '#10b981' }, { cat: 'Spice', spend: 1440000, pct: 24.9, color: '#f59e0b' }, { cat: 'Vegetable', spend: 540000, pct: 9.3, color: '#3b82f6' }, { cat: 'Herbs', spend: 576000, pct: 9.9, color: '#8b5cf6' }, { cat: 'Other', spend: 350000, pct: 6.1, color: '#6b7280' }];
const PRICE_HIST = [
  { product: 'Rice FARO 44', history: [{ m: 'May', p: 4400 }, { m: 'Jun', p: 4500 }, { m: 'Jul', p: 4600 }, { m: 'Aug', p: 4750 }, { m: 'Sep', p: 4800 }, { m: 'Oct', p: 4800 }] },
  { product: 'Dried Red Chilli', history: [{ m: 'May', p: 2000 }, { m: 'Jun', p: 2100 }, { m: 'Jul', p: 2200 }, { m: 'Aug', p: 2300 }, { m: 'Sep', p: 2400 }, { m: 'Oct', p: 2400 }] },
];
const TOP_FARMERS = [
  { name: 'Agrifuture Farm', spend: 2400000, orders: 12, avgOrder: 200000, lastOrder: '2024-10-15' },
  { name: 'Kano Grain Ltd', spend: 1056000, orders: 4, avgOrder: 264000, lastOrder: '2024-10-12' },
  { name: 'Plateau Veg Farm', spend: 540000, orders: 6, avgOrder: 90000, lastOrder: '2024-10-10' },
  { name: 'SpiceWorld Supply', spend: 360000, orders: 3, avgOrder: 120000, lastOrder: '2024-10-05' },
];

export default function PurchaseAnalyticsPage() {
  const [tab, setTab] = useState('overview');
  const [data, setData] = useState({ totalSpend: 5786000, totalOrders: 39, avgOrderValue: 148359, savings: 384000, savingsRate: 6.2 });

  useEffect(() => { api('/api/purchase-analytics/summary').then(r => { if (r.data) setData(r.data); }); }, []);

  const totalSpend6m = MONTHLY.reduce((s, m) => s + m.spend, 0);
  const growth = Math.round(((MONTHLY[5].spend - MONTHLY[4].spend) / MONTHLY[4].spend) * 100);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">📊 Purchase Analytics</h1><p className="text-sm text-[rgb(var(--c-muted))]">Spend trends · Category breakdown · Price tracking · Supplier performance</p></div>

      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl p-6 text-white">
        <p className="text-sm font-semibold opacity-80 mb-1">Total Spend (6 months)</p>
        <p className="text-5xl font-black mb-2">₦{(totalSpend6m / 1000000).toFixed(2)}M</p>
        <div className="flex gap-6 flex-wrap text-sm">
          {[['Orders', data.totalOrders || 39], ['Avg Order', `₦${Number(data.avgOrderValue || 148359).toLocaleString()}`], ['Savings', `₦${Number(data.savings || 384000).toLocaleString()}`], ['MoM Growth', `+${growth}%`]].map(([k, v]) => (
            <div key={k}><p className="opacity-70 text-xs">{k}</p><p className="font-bold">{v}</p></div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Total Spend" value={`₦${(totalSpend6m / 1000000).toFixed(1)}M`} icon="💸" color="blue" />
        <KPICard title="Total Orders" value={data.totalOrders || 39} icon="📋" color="teal" />
        <KPICard title="Total Savings" value={`₦${Number(data.savings || 384000).toLocaleString()}`} icon="💰" color="green" subtitle="Bulk + negotiation" />
        <KPICard title="Savings Rate" value={`${data.savingsRate || 6.2}%`} icon="📉" color="amber" trendValue="+1.2pp" trend="up" />
      </div>

      <div className="flex gap-1.5 flex-wrap">
        {[['overview', '📈 Overview'], ['categories', '🗂️ Categories'], ['prices', '💲 Price Tracker'], ['suppliers', '👨‍🌾 Suppliers']].map(([v, l]) => (
          <button key={v} onClick={() => setTab(v)} className={`px-3 py-1.5 text-xs font-bold rounded-xl transition ${tab === v ? 'bg-blue-600 text-white' : 'border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>{l}</button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <DataCard title="📈 Monthly Spend Trend" className="lg:col-span-2">
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={MONTHLY}>
                <defs><linearGradient id="spendg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} /><stop offset="95%" stopColor="#3b82f6" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.04)" />
                <XAxis dataKey="m" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `₦${(v / 1000000).toFixed(1)}M`} />
                <Tooltip formatter={v => [`₦${Number(v).toLocaleString()}`, 'Spend']} contentStyle={{ borderRadius: '12px', fontSize: '11px' }} />
                <Area type="monotone" dataKey="spend" stroke="#3b82f6" strokeWidth={3} fill="url(#spendg)" />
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
                <Bar dataKey="orders" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </DataCard>
        </div>
      )}

      {tab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="🥧 Spend by Category">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart><Pie data={BY_CAT} cx="50%" cy="50%" outerRadius={95} dataKey="spend" nameKey="cat" label={({ cat, pct }) => `${cat} ${pct}%`} labelLine={false}>{BY_CAT.map((b, i) => <Cell key={i} fill={b.color} />)}</Pie><Tooltip formatter={v => [`₦${Number(v).toLocaleString()}`, 'Spend']} /></PieChart>
            </ResponsiveContainer>
          </DataCard>
          <DataCard title="📊 Category Breakdown">
            <div className="space-y-3 pt-2">
              {BY_CAT.map(c => (
                <div key={c.cat}>
                  <div className="flex justify-between text-sm mb-1">
                    <div className="flex items-center gap-2"><div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c.color }} /><span className="font-semibold">{c.cat}</span></div>
                    <div className="text-right"><span className="font-extrabold" style={{ color: c.color }}>₦{(c.spend / 1000000).toFixed(2)}M</span><span className="text-[10px] text-[rgb(var(--c-muted))] ml-2">{c.pct}%</span></div>
                  </div>
                  <div className="w-full bg-[rgb(var(--c-bg))] rounded-full h-2"><div className="h-2 rounded-full" style={{ width: `${c.pct}%`, backgroundColor: c.color }} /></div>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'prices' && (
        <DataCard title="💲 Price History Tracker">
          <div className="space-y-6">
            {PRICE_HIST.map(ph => (
              <div key={ph.product}>
                <div className="flex justify-between items-center mb-2">
                  <p className="font-extrabold">{ph.product}</p>
                  <div className="text-xs text-[rgb(var(--c-muted))]">
                    {ph.history[0].p < ph.history[ph.history.length - 1].p ? <span className="text-red-500 font-bold">↑ +{Math.round(((ph.history[ph.history.length - 1].p - ph.history[0].p) / ph.history[0].p) * 100)}% since May</span> : <span className="text-green-500 font-bold">↓ Stable</span>}
                  </div>
                </div>
                <ResponsiveContainer width="100%" height={80}>
                  <LineChart data={ph.history}>
                    <XAxis dataKey="m" tick={{ fontSize: 9 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 9 }} axisLine={false} tickLine={false} tickFormatter={v => `₦${(v / 1000).toFixed(1)}K`} domain={['auto', 'auto']} />
                    <Tooltip formatter={v => [`₦${Number(v).toLocaleString()}/unit`, 'Price']} contentStyle={{ borderRadius: '10px', fontSize: '10px' }} />
                    <Line type="monotone" dataKey="p" stroke="#3b82f6" strokeWidth={2} dot={{ fill: '#3b82f6', r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ))}
          </div>
        </DataCard>
      )}

      {tab === 'suppliers' && (
        <DataCard title="👨‍🌾 Top Suppliers by Spend">
          <div className="space-y-4">
            {TOP_FARMERS.map((f, i) => (
              <div key={f.name} className="flex items-center gap-4 p-3 rounded-xl hover:bg-[rgb(var(--c-bg))] transition border border-transparent hover:border-[rgb(var(--c-border))]">
                <span className="text-xl font-extrabold text-[rgb(var(--c-muted))] w-6 text-center">{i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}</span>
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-white font-extrabold shrink-0">{f.name[0]}</div>
                <div className="flex-1 min-w-0"><p className="font-extrabold">{f.name}</p><p className="text-[10px] text-[rgb(var(--c-muted))]">{f.orders} orders · Last: {f.lastOrder}</p></div>
                <div className="text-right shrink-0"><p className="font-extrabold text-blue-600">₦{(f.spend / 1000000).toFixed(2)}M</p><p className="text-[10px] text-[rgb(var(--c-muted))]">avg ₦{(f.avgOrder / 1000).toFixed(0)}K/order</p></div>
              </div>
            ))}
          </div>
        </DataCard>
      )}
    </div>
  );
}
