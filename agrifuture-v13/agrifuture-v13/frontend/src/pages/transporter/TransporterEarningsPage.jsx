import { Badge, Button, DataCard, KPICard, DataTable } from '../../components/ui/index.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const MONTH_DATA = [
  {m:'May',gross:312000,net:287040,jobs:14},{m:'Jun',gross:384000,net:353280,jobs:17},
  {m:'Jul',gross:298000,net:274160,jobs:13},{m:'Aug',gross:432000,net:397440,jobs:19},
  {m:'Sep',gross:380000,net:349600,jobs:16},{m:'Oct',gross:468000,net:430560,jobs:21},
];
const PAYOUTS = [
  {id:'PAY-2411',period:'Oct 1–7',jobs:5,gross:168000,fee:13440,net:154560,status:'paid',date:'Oct 8'},
  {id:'PAY-2408',period:'Oct 8–14',jobs:7,gross:196000,fee:15680,net:180320,status:'paid',date:'Oct 15'},
  {id:'PAY-2405',period:'Oct 15–21',jobs:6,gross:104000,fee:8320,net:95680,status:'pending',date:'Oct 22'},
];

export default function TransporterEarningsPage() {
  const { toast } = useToast();
  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-black">💰 Earnings</h1><p className="text-sm text-[rgb(var(--c-muted))]">Income summary and payout history</p></div>
        <Button onClick={()=>toast({type:'success',title:'Bank details updated'})} variant="secondary">Update Bank Details</Button>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Gross (Oct)" value="₦468K" icon="💰" color="amber" trendValue="+23%" trend="up"/>
        <KPICard title="Net (Oct)" value="₦430.5K" icon="💵" color="green"/>
        <KPICard title="Platform Fee" value="₦37.4K" icon="💸" color="gray" subtitle="8% of gross"/>
        <KPICard title="Pending Payout" value="₦95.7K" icon="⏳" color="blue"/>
      </div>
      <DataCard title="📊 Monthly Earnings Trend">
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={MONTH_DATA}>
            <XAxis dataKey="m" tick={{fontSize:9}} axisLine={false} tickLine={false}/>
            <YAxis tick={{fontSize:9}} axisLine={false} tickLine={false} tickFormatter={v=>`₦${(v/1000).toFixed(0)}K`}/>
            <Tooltip formatter={v=>`₦${v.toLocaleString()}`}/>
            <Bar dataKey="gross" name="Gross" fill="#f59e0b" radius={[4,4,0,0]}/>
            <Bar dataKey="net" name="Net" fill="#10b981" radius={[4,4,0,0]}/>
          </BarChart>
        </ResponsiveContainer>
      </DataCard>
      <DataCard title="💳 Payout History">
        <DataTable columns={[
          {key:'id',label:'Payout ID',render:v=><code className="text-[9px] font-mono">{v}</code>},
          {key:'period',label:'Period'},
          {key:'jobs',label:'Jobs'},
          {key:'gross',label:'Gross',render:v=>`₦${v.toLocaleString()}`},
          {key:'fee',label:'Fee (8%)',render:v=><span className="text-red-500">-₦{v.toLocaleString()}</span>},
          {key:'net',label:'Net',render:v=><span className="font-extrabold text-green-600">₦{v.toLocaleString()}</span>},
          {key:'status',label:'Status',render:v=><Badge color={v==='paid'?'green':'amber'} dot size="xs">{v}</Badge>},
          {key:'date',label:'Pay Date'},
          {key:'id',label:'',sortable:false,render:(_,r)=>(
            <button onClick={()=>toast({type:'info',title:'Statement downloaded'})} className="text-[9px] text-blue-600 font-bold hover:underline">Statement</button>
          )},
        ]} rows={PAYOUTS}/>
      </DataCard>
    </div>
  );
}