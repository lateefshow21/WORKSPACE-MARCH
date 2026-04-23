import { BarChart, Bar, AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
const MONTHLY = [{m:'May',revenue:240000,expenses:98000,jobs:8},{m:'Jun',revenue:310000,expenses:112000,jobs:11},{m:'Jul',revenue:280000,expenses:95000,jobs:9},{m:'Aug',revenue:420000,expenses:145000,jobs:14},{m:'Sep',revenue:385000,expenses:128000,jobs:12},{m:'Oct',revenue:495000,expenses:134200,jobs:16}];
const RATING = [{m:'May',r:4.5},{m:'Jun',r:4.7},{m:'Jul',r:4.6},{m:'Aug',r:4.8},{m:'Sep',r:4.8},{m:'Oct',r:4.9}];

export default function TransporterAnalyticsPage() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[rgb(var(--c-text))]">My Analytics <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 ml-2">v17</span></h1>
        <p className="text-sm text-[rgb(var(--c-muted))]">Revenue trends, job performance & fleet profitability insights</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[{l:'Total Revenue',v:'₦2.13M',i:'💰',sub:'Last 6 months'},{l:'Total Jobs',v:'70',i:'🚚',sub:'Completed'},{l:'Avg Profit Margin',v:'65.4%',i:'📈',sub:'+2.1% vs prior'},{l:'Avg Rating',v:'4.7/5',i:'⭐',sub:'Across all jobs'}].map(k=>(
          <div key={k.l} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-4"><div className="text-2xl mb-1">{k.i}</div><div className="text-xl font-bold text-[rgb(var(--c-text))]">{k.v}</div><div className="text-xs font-medium text-[rgb(var(--c-text))]">{k.l}</div><div className="text-xs text-[rgb(var(--c-muted))]">{k.sub}</div></div>
        ))}
      </div>
      <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-4">
        <h3 className="font-semibold mb-4 text-[rgb(var(--c-text))]">Revenue vs Expenses</h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={MONTHLY}><CartesianGrid strokeDasharray="3 3" opacity={0.3}/><XAxis dataKey="m" tick={{fontSize:12}}/><YAxis tickFormatter={v=>`₦${(v/1000).toFixed(0)}K`} tick={{fontSize:12}}/><Tooltip formatter={v=>`₦${v.toLocaleString()}`}/>
            <Bar dataKey="revenue" fill="#10b981" name="Revenue"/><Bar dataKey="expenses" fill="#f59e0b" name="Expenses"/>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-4">
          <h3 className="font-semibold mb-4 text-[rgb(var(--c-text))]">Jobs per Month</h3>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={MONTHLY}><CartesianGrid strokeDasharray="3 3" opacity={0.3}/><XAxis dataKey="m" tick={{fontSize:11}}/><YAxis tick={{fontSize:11}}/><Tooltip/>
              <Area type="monotone" dataKey="jobs" stroke="#6366f1" fill="#ede9fe" name="Jobs"/>
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-4">
          <h3 className="font-semibold mb-4 text-[rgb(var(--c-text))]">Customer Rating Trend</h3>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={RATING}><CartesianGrid strokeDasharray="3 3" opacity={0.3}/><XAxis dataKey="m" tick={{fontSize:11}}/><YAxis domain={[4,5]} tick={{fontSize:11}}/><Tooltip/>
              <Line type="monotone" dataKey="r" stroke="#f59e0b" strokeWidth={2} name="Rating" dot={{r:4}}/>
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
