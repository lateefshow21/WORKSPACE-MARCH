import { KPICard, DataCard, Badge, DataTable } from '../../components/ui/index.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';
const MONTH = [
  {m:'May',gmv:6480000,commission:194400,payout:6285600},
  {m:'Jun',gmv:7460000,commission:223800,payout:7236200},
  {m:'Jul',gmv:6800000,commission:204000,payout:6596000},
  {m:'Aug',gmv:8300000,commission:249000,payout:8051000},
  {m:'Sep',gmv:9380000,commission:281400,payout:9098600},
  {m:'Oct',gmv:10160000,commission:304800,payout:9855200},
];
export default function AdminFinancePage() {
  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">💰 Platform Financials</h1><p className="text-sm text-[rgb(var(--c-muted))]">Revenue, payouts, and commission overview</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="GMV (Oct)" value="₦10.16M" icon="💰" color="green" trendValue="+8.3%" trend="up"/>
        <KPICard title="Commission (3%)" value="₦304.8K" icon="📊" color="purple" trendValue="+8.3%" trend="up"/>
        <KPICard title="Payouts to Farmers" value="₦7.56M" icon="👨‍🌾" color="teal"/>
        <KPICard title="Payouts to Transporters" value="₦760K" icon="🚛" color="amber"/>
      </div>
      <DataCard title="📊 Monthly GMV & Commission">
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={MONTH}>
            <XAxis dataKey="m" tick={{fontSize:9}} axisLine={false} tickLine={false}/>
            <YAxis tick={{fontSize:9}} axisLine={false} tickLine={false} tickFormatter={v=>`₦${(v/1000000).toFixed(1)}M`}/>
            <Tooltip formatter={v=>`₦${v.toLocaleString()}`}/>
            <Legend iconSize={8} wrapperStyle={{fontSize:9}}/>
            <Bar dataKey="gmv" name="GMV" fill="#10b981" radius={[4,4,0,0]}/>
            <Bar dataKey="commission" name="Commission" fill="#8b5cf6" radius={[4,4,0,0]}/>
          </BarChart>
        </ResponsiveContainer>
      </DataCard>
      <DataCard title="📋 Monthly Breakdown">
        <DataTable columns={[
          {key:'m',label:'Month'},
          {key:'gmv',label:'GMV',render:v=><span className="font-extrabold text-green-600">₦{v.toLocaleString()}</span>},
          {key:'commission',label:'Commission (3%)',render:v=>`₦${v.toLocaleString()}`},
          {key:'payout',label:'Payouts',render:v=>`₦${v.toLocaleString()}`},
        ]} rows={MONTH}/>
      </DataCard>
    </div>
  );
}