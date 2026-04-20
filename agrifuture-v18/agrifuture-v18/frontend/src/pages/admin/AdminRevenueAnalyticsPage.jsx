import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
const MRR = [{m:'May',revenue:1480000,farmer:444000,transporter:592000,other:444000},{m:'Jun',revenue:1890000,farmer:567000,transporter:756000,other:567000},{m:'Jul',revenue:1720000,farmer:516000,transporter:688000,other:516000},{m:'Aug',revenue:2340000,farmer:702000,transporter:936000,other:702000},{m:'Sep',revenue:2180000,farmer:654000,transporter:872000,other:654000},{m:'Oct',revenue:2640000,farmer:792000,transporter:1056000,other:792000}];
const PIE = [{name:'Farmer Commission',value:374400,color:'#10b981'},{name:'Transporter Fee',value:599040,color:'#6366f1'},{name:'Subscriptions',value:180000,color:'#f59e0b'},{name:'Other',value:89760,color:'#e5e7eb'}];

export default function AdminRevenueAnalyticsPage() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[rgb(var(--c-text))]">Revenue Analytics <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 ml-2">v17</span></h1>
        <p className="text-sm text-[rgb(var(--c-muted))]">Platform revenue breakdown, MRR trends and commission analysis</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[{l:'Oct Revenue',v:'₦2.64M',i:'💰',sub:'+21% vs Sep'},{l:'YTD Revenue',v:'₦12.25M',i:'📈',sub:'On target'},{l:'Farmer Commissions',v:'₦792K',i:'🌾',sub:'This month'},{l:'Transporter Fees',v:'₦1.06M',i:'🚛',sub:'This month'}].map(k=>(
          <div key={k.l} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-4">
            <div className="text-2xl mb-1">{k.i}</div>
            <div className="text-xl font-bold text-[rgb(var(--c-text))]">{k.v}</div>
            <div className="text-xs font-medium text-[rgb(var(--c-text))]">{k.l}</div>
            <div className="text-xs text-[rgb(var(--c-muted))]">{k.sub}</div>
          </div>
        ))}
      </div>
      <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-4">
        <h3 className="font-semibold mb-4 text-[rgb(var(--c-text))]">Revenue by Stream (₦)</h3>
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart data={MRR}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.3}/>
            <XAxis dataKey="m" tick={{fontSize:12}}/>
            <YAxis tickFormatter={v=>`₦${(v/1000000).toFixed(1)}M`} tick={{fontSize:12}}/>
            <Tooltip formatter={v=>`₦${v.toLocaleString()}`}/>
            <Area type="monotone" dataKey="farmer" stroke="#10b981" fill="#d1fae5" stackId="1" name="Farmer Commission"/>
            <Area type="monotone" dataKey="transporter" stroke="#6366f1" fill="#ede9fe" stackId="1" name="Transporter Fee"/>
            <Area type="monotone" dataKey="other" stroke="#f59e0b" fill="#fef3c7" stackId="1" name="Other"/>
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-4">
          <h3 className="font-semibold mb-4 text-[rgb(var(--c-text))]">Revenue Mix (Oct)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={PIE} cx="50%" cy="50%" outerRadius={75} dataKey="value" label={({name,percent})=>`${(percent*100).toFixed(0)}%`} labelLine={false}>
                {PIE.map((e,i)=><Cell key={i} fill={e.color}/>)}
              </Pie>
              <Tooltip formatter={v=>`₦${v.toLocaleString()}`}/>
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-4">
          <h3 className="font-semibold mb-3 text-[rgb(var(--c-text))]">Revenue Targets</h3>
          {[{label:'Q4 2024 Target',current:5310000,target:6000000},{label:'Annual Target',current:12250000,target:18000000}].map(t=>(
            <div key={t.label} className="mb-4">
              <div className="flex justify-between text-sm mb-1">
                <span className="font-medium text-[rgb(var(--c-text))]">{t.label}</span>
                <span className="text-[rgb(var(--c-muted))]">{Math.round(t.current/t.target*100)}%</span>
              </div>
              <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-[rgb(var(--c-accent))] rounded-full" style={{width:`${Math.min(100,Math.round(t.current/t.target*100))}%`}}/>
              </div>
              <div className="flex justify-between text-xs text-[rgb(var(--c-muted))] mt-1">
                <span>₦{(t.current/1000000).toFixed(2)}M achieved</span>
                <span>₦{(t.target/1000000).toFixed(0)}M target</span>
              </div>
            </div>
          ))}
          <div className="mt-4 bg-green-50 rounded-xl p-3">
            <div className="text-xs font-semibold text-green-700 mb-1">📈 Growth Projection</div>
            <div className="text-sm text-green-800">At current rate, platform will hit ₦15.8M ARR by year end — 87% of annual target.</div>
          </div>
        </div>
      </div>
    </div>
  );
}
