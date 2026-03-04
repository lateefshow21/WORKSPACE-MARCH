import { KPICard, DataCard } from '../../components/ui/index.jsx';
import { LineChart, Line, BarChart, Bar, AreaChart, Area, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';
const USERS = [{m:'May',farmers:1102,buyers:724,transporters:264},{m:'Jun',farmers:1148,buyers:768,transporters:284},{m:'Jul',farmers:1172,buyers:792,transporters:298},{m:'Aug',farmers:1198,buyers:812,transporters:308},{m:'Sep',farmers:1224,buyers:832,transporters:312},{m:'Oct',farmers:1248,buyers:842,transporters:317}];
const ORDERS = [{m:'May',orders:28,value:6480000},{m:'Jun',orders:34,value:7460000},{m:'Jul',orders:31,value:6800000},{m:'Aug',orders:38,value:8300000},{m:'Sep',orders:42,value:9380000},{m:'Oct',orders:48,value:10160000}];
export default function AdminAnalyticsPage() {
  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">📊 Platform Analytics</h1><p className="text-sm text-[rgb(var(--c-muted))]">Growth trends across all roles and metrics</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="User Growth (Oct)" value="+31" icon="📈" color="purple" trendValue="+2.5%" trend="up"/>
        <KPICard title="Order Growth" value="+14.3%" icon="📋" color="green" trendValue="MoM" trend="up"/>
        <KPICard title="GMV Growth" value="+8.3%" icon="💰" color="teal" trend="up"/>
        <KPICard title="Dispute Rate" value="0.83%" icon="⚖️" color="amber" trendValue="-0.1%" trend="down"/>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <DataCard title="👥 User Growth by Role">
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={USERS}>
              <XAxis dataKey="m" tick={{fontSize:9}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fontSize:9}} axisLine={false} tickLine={false}/>
              <Tooltip/>
              <Legend iconSize={8} wrapperStyle={{fontSize:9}}/>
              <Line dataKey="farmers" name="Farmers" stroke="#10b981" strokeWidth={2} dot={false}/>
              <Line dataKey="buyers" name="Buyers" stroke="#3b82f6" strokeWidth={2} dot={false}/>
              <Line dataKey="transporters" name="Transporters" stroke="#f59e0b" strokeWidth={2} dot={false}/>
            </LineChart>
          </ResponsiveContainer>
        </DataCard>
        <DataCard title="📋 Orders & GMV Trend">
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={ORDERS}>
              <XAxis dataKey="m" tick={{fontSize:9}} axisLine={false} tickLine={false}/>
              <YAxis tick={{fontSize:9}} axisLine={false} tickLine={false} tickFormatter={v=>`₦${(v/1000000).toFixed(0)}M`}/>
              <Tooltip formatter={v=>typeof v==='number'&&v>1000?`₦${v.toLocaleString()}`:v}/>
              <Legend iconSize={8} wrapperStyle={{fontSize:9}}/>
              <Bar dataKey="value" name="GMV" fill="#10b981" radius={[4,4,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </DataCard>
      </div>
    </div>
  );
}