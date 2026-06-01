import { useState, useEffect, useRef } from 'react';
import { Badge, DataCard, KPICard } from '../../components/ui/index.jsx';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const DEMO_SERVICES=[
  {name:'API Server',      status:'operational',latencyMs:42,  uptime:'99.98%',icon:'🖥️',checks:48,failures:0},
  {name:'MongoDB',         status:'operational',latencyMs:8,   uptime:'99.99%',icon:'🗄️',checks:48,failures:0},
  {name:'File Storage',    status:'operational',latencyMs:120, uptime:'99.95%',icon:'📦',checks:48,failures:1},
  {name:'Email Service',   status:'degraded',   latencyMs:1400,uptime:'98.2%', icon:'📧',checks:48,failures:4,note:'High latency — monitoring'},
  {name:'SMS Gateway',     status:'operational',latencyMs:320, uptime:'99.7%', icon:'📱',checks:48,failures:1},
  {name:'Payment Gateway', status:'operational',latencyMs:280, uptime:'99.9%', icon:'💳',checks:48,failures:0},
  {name:'Redis Cache',     status:'operational',latencyMs:2,   uptime:'100%',  icon:'⚡',checks:48,failures:0},
  {name:'Background Jobs', status:'operational',latencyMs:null,uptime:'99.8%', icon:'⚙️',checks:48,failures:1},
];
const STATUS_META={operational:{color:'green',label:'Operational'},degraded:{color:'amber',label:'Degraded'},down:{color:'red',label:'Down'},maintenance:{color:'blue',label:'Maintenance'}};
const genLatency=()=>[{t:'10min',api:40,db:8},{t:'9min',api:42,db:9},{t:'8min',api:38,db:7},{t:'7min',api:45,db:8},{t:'6min',api:44,db:9},{t:'5min',api:41,db:8},{t:'4min',api:43,db:7},{t:'3min',api:1400,db:8},{t:'2min',api:420,db:9},{t:'1min',api:42,db:8}];

export default function AdminPlatformHealthPage() {
  const [services,setServices]=useState(DEMO_SERVICES);
  const [health,setHealth]=useState({overall:'operational',serverStats:{uptime:0,memMB:0,node:'',pid:0},incidents:[]});
  const [latency]=useState(genLatency());
  const [lastRefresh,setLastRefresh]=useState(new Date());
  const [autoRefresh,setAutoRefresh]=useState(true);
  const intervalRef=useRef(null);

  const refresh=async()=>{
    try{
      const [r1,r2]=await Promise.all([fetch('/api/health',{credentials:'include'}),fetch('/api/admin/platform-health/status',{credentials:'include'})]);
      const [d1,d2]=await Promise.all([r1.json(),r2.json()]);
      if(d2.data?.data?.services?.length) setServices(d2.data.data.services);
      if(d2.data?.data) setHealth(d2.data.data);
    }catch(e){}
    setLastRefresh(new Date());
  };

  useEffect(()=>{ refresh(); },[]);
  useEffect(()=>{
    if(autoRefresh){intervalRef.current=setInterval(refresh,30000);}
    else{clearInterval(intervalRef.current);}
    return()=>clearInterval(intervalRef.current);
  },[autoRefresh]);

  const operational=services.filter(s=>s.status==='operational').length;
  const degraded=services.filter(s=>s.status==='degraded').length;
  const down=services.filter(s=>s.status==='down').length;
  const overallStatus=down>0?'major_outage':degraded>0?'partial_outage':'operational';

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-black">🟢 Platform Health</h1><p className="text-sm text-[rgb(var(--c-muted))]">System status · Service health · Performance monitoring</p></div>
        <div className="flex items-center gap-3">
          <span className="text-[10px] text-[rgb(var(--c-muted))]">Last: {lastRefresh.toLocaleTimeString()}</span>
          <button onClick={()=>setAutoRefresh(v=>!v)} className={`text-xs px-3 py-1.5 rounded-xl font-semibold border-2 transition ${autoRefresh?'border-green-500 bg-green-50 text-green-700 dark:bg-green-900/30':'border-[rgb(var(--c-border))] text-[rgb(var(--c-muted))]'}`}>{autoRefresh?'🔴 Live':'⚪ Paused'}</button>
          <button onClick={refresh} className="text-xs px-3 py-1.5 rounded-xl font-semibold border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))] transition">🔄 Refresh</button>
        </div>
      </div>

      {/* Overall status banner */}
      <div className={`flex items-center gap-3 p-4 rounded-2xl border-2 ${overallStatus==='operational'?'border-green-400 bg-green-50 dark:bg-green-900/20':overallStatus==='partial_outage'?'border-amber-400 bg-amber-50 dark:bg-amber-900/20':'border-red-400 bg-red-50 dark:bg-red-900/20'}`}>
        <span className="text-2xl">{overallStatus==='operational'?'✅':overallStatus==='partial_outage'?'⚠️':'🔴'}</span>
        <div>
          <p className={`font-black text-lg ${overallStatus==='operational'?'text-green-700 dark:text-green-300':overallStatus==='partial_outage'?'text-amber-700 dark:text-amber-300':'text-red-700 dark:text-red-300'}`}>
            {overallStatus==='operational'?'All Systems Operational':overallStatus==='partial_outage'?'Partial Outage — Some services degraded':'Major Outage — Immediate attention required'}
          </p>
          <p className="text-xs text-[rgb(var(--c-muted))]">{operational}/{services.length} services operational · {degraded} degraded · {down} down</p>
        </div>
        {autoRefresh&&<div className="ml-auto flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"/><span className="text-xs text-green-600">Live</span></div>}
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="API Latency" value={`${services.find(s=>s.name==='API Server')?.latencyMs||42}ms`} icon="⚡" color="green" subtitle="Current response time"/>
        <KPICard title="DB Latency"  value={`${services.find(s=>s.name==='MongoDB')?.latencyMs||8}ms`}  icon="🗄️" color="blue" subtitle="MongoDB query time"/>
        <KPICard title="Services Up" value={`${operational}/${services.length}`} icon="✅" color="green"/>
        <KPICard title="Server Uptime" value={health.serverStats?.uptime?`${Math.round(health.serverStats.uptime/3600)}h`:health.serverStats?.uptime===0?'—':'N/A'} icon="🖥️" color="purple"/>
      </div>

      {/* Services grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {services.map(s=>{
          const sm=STATUS_META[s.status]||{color:'gray',label:s.status};
          return (
            <div key={s.name} className={`p-4 rounded-2xl border-2 transition ${s.status==='operational'?'border-green-200 bg-green-50/30 dark:border-green-800 dark:bg-green-900/10':s.status==='degraded'?'border-amber-200 bg-amber-50/30 dark:border-amber-800 dark:bg-amber-900/10':'border-red-200 bg-red-50/30 dark:border-red-800 dark:bg-red-900/10'}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xl">{s.icon}</span>
                <Badge color={sm.color} dot size="xs">{sm.label}</Badge>
              </div>
              <p className="font-bold text-sm mb-1">{s.name}</p>
              <div className="space-y-1 text-xs text-[rgb(var(--c-muted))]">
                {s.latencyMs&&<p>Latency: <span className={`font-bold ${s.latencyMs>500?'text-red-600':s.latencyMs>100?'text-amber-600':'text-green-600'}`}>{s.latencyMs}ms</span></p>}
                <p>Uptime: <span className="font-bold text-[rgb(var(--c-text))]">{s.uptime}</span></p>
                <p>Checks: {s.checks} · Failures: <span className={s.failures>0?'text-red-600 font-bold':''}>{s.failures}</span></p>
              </div>
              {s.note&&<p className="text-[10px] text-amber-600 dark:text-amber-400 mt-1">⚠️ {s.note}</p>}
            </div>
          );
        })}
      </div>

      {/* Latency chart */}
      <DataCard title="📈 API &amp; DB Latency (10 min)">
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={latency}><CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" strokeOpacity={0.5}/><XAxis dataKey="t" tick={{fontSize:10}}/><YAxis tick={{fontSize:9}} width={40}/><Tooltip/><Legend/><Line type="monotone" dataKey="api" stroke="#10b981" strokeWidth={2} dot={false} name="API (ms)"/><Line type="monotone" dataKey="db" stroke="#6366f1" strokeWidth={2} dot={false} name="DB (ms)"/></LineChart>
        </ResponsiveContainer>
      </DataCard>

      {/* Incidents */}
      {health.incidents?.length>0&&(
        <DataCard title="📋 Recent Incidents">
          <div className="space-y-2">
            {health.incidents.map((inc,i)=>(
              <div key={i} className="flex items-start gap-3 p-2.5 rounded-xl border border-[rgb(var(--c-border))]">
                <span className="text-lg">{inc.type==='warning'?'⚠️':inc.type==='info'?'ℹ️':'✅'}</span>
                <div><p className="text-xs font-semibold">{inc.date}</p><p className="text-sm text-[rgb(var(--c-muted))]">{inc.msg}</p></div>
              </div>
            ))}
          </div>
        </DataCard>
      )}
    </div>
  );
}
