import { AreaChart, Area, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
const SPEND = [{m:'Apr',spend:380000},{m:'May',spend:480000},{m:'Jun',spend:680000},{m:'Jul',spend:520000},{m:'Aug',spend:840000},{m:'Sep',spend:760000},{m:'Oct',spend:920000}];
const CATS = [{name:'Grain',value:1680000,color:'#10b981'},{name:'Spice',value:840000,color:'#f59e0b'},{name:'Vegetable',value:630000,color:'#3b82f6'},{name:'Legume',value:420000,color:'#6366f1'},{name:'Other',value:430000,color:'#e5e7eb'}];

export default function BuyerSpendAnalysisPage() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[rgb(var(--c-text))]">Spend Analysis <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 ml-2">v17</span></h1>
        <p className="text-sm text-[rgb(var(--c-muted))]">Deep analysis of procurement spending, trends & savings opportunities</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[{l:'YTD Spend',v:'₦4.2M',i:'💰',sub:'+22% YoY'},{l:'This Month',v:'₦920K',i:'📅',sub:'7% over budget'},{l:'Avg/Order',v:'₦108K',i:'📦',sub:'Stable'},{l:'Savings',v:'₦184K',i:'🏷️',sub:'Via bulk orders'}].map(k=>(
          <div key={k.l} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-4"><div className="text-2xl mb-1">{k.i}</div><div className="text-xl font-bold text-[rgb(var(--c-text))]">{k.v}</div><div className="text-xs font-medium text-[rgb(var(--c-text))]">{k.l}</div><div className="text-xs text-[rgb(var(--c-muted))]">{k.sub}</div></div>
        ))}
      </div>
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-4">
          <h3 className="font-semibold mb-4 text-[rgb(var(--c-text))]">Monthly Spend Trend</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={SPEND}><CartesianGrid strokeDasharray="3 3" opacity={0.3}/><XAxis dataKey="m" tick={{fontSize:11}}/><YAxis tickFormatter={v=>`₦${(v/1000).toFixed(0)}K`} tick={{fontSize:11}}/><Tooltip formatter={v=>`₦${v.toLocaleString()}`}/>
              <Area type="monotone" dataKey="spend" stroke="#6366f1" fill="#ede9fe" name="Spend"/>
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-4">
          <h3 className="font-semibold mb-4 text-[rgb(var(--c-text))]">Spend by Category</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart><Pie data={CATS} cx="50%" cy="50%" outerRadius={75} dataKey="value" label={({name,percent})=>`${name} ${(percent*100).toFixed(0)}%`} labelLine={false} tick={{fontSize:10}}>
              {CATS.map((c,i)=><Cell key={i} fill={c.color}/>)}
            </Pie><Tooltip formatter={v=>`₦${v.toLocaleString()}`}/></PieChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[rgb(var(--c-border))]"><h3 className="font-semibold text-[rgb(var(--c-text))]">Savings Opportunities</h3></div>
        {[{rec:'Consolidate grain orders — save 8-12%',potential:'₦134K/mo',effort:'Low'},{rec:'Switch to forward contracts on Chilli — lock in current low rates',potential:'₦92K/mo',effort:'Medium'},{rec:'Increase Moringa order frequency to monthly to qualify for bulk discount',potential:'₦38K/mo',effort:'Low'}].map((s,i)=>(
          <div key={i} className="flex items-center gap-3 px-5 py-4 border-b border-[rgb(var(--c-border))] last:border-0">
            <span className="text-xl">💡</span>
            <div className="flex-1 text-sm text-[rgb(var(--c-text))]">{s.rec}</div>
            <div className="text-right"><div className="font-semibold text-green-600 text-sm">{s.potential}</div><div className="text-xs text-[rgb(var(--c-muted))]">Effort: {s.effort}</div></div>
          </div>
        ))}
      </div>
    </div>
  );
}
