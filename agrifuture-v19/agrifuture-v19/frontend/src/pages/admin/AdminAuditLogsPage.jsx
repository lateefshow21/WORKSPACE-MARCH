import { useState, useEffect } from 'react';
import { Badge, Button, KPICard } from '../../components/ui/index.jsx';
import { v19Api } from '../../lib/roleApi.js';

const DEMO=[
  {_id:'al1',action:'kyc.approved',   actor:'Admin (Seun)',targetUser:'Emeka Obi',     role:'farmer',    ipAddress:'102.89.4.12',  timestamp:'2024-10-15T09:14:22Z',severity:'low',  details:{certLevel:'full'}},
  {_id:'al2',action:'payout.processed',actor:'Admin (Seun)',targetUser:'Kola Express', role:'transporter',ipAddress:'102.89.4.12', timestamp:'2024-10-15T09:02:11Z',severity:'medium',details:{amount:364000,reference:'PAY-001'}},
  {_id:'al3',action:'user.suspended',  actor:'Admin (Femi)',targetUser:'SwiftMove Ltd', role:'transporter',ipAddress:'197.211.60.4',timestamp:'2024-10-14T16:44:55Z',severity:'high',  details:{reason:'KYC fraud attempt'}},
  {_id:'al4',action:'config.updated',  actor:'Admin (Seun)',targetUser:'Platform',      role:'system',     ipAddress:'102.89.4.12', timestamp:'2024-10-14T14:30:00Z',severity:'high',  details:{field:'transaction_fee_pct',from:'7',to:'8'}},
  {_id:'al5',action:'kyc.rejected',    actor:'Admin (Femi)',targetUser:'Unknown Corp',  role:'buyer',      ipAddress:'197.211.60.4',timestamp:'2024-10-13T11:22:18Z',severity:'medium',details:{reason:'Expired CAC'}},
  {_id:'al6',action:'dispute.resolved',actor:'Admin (Seun)',targetUser:'FoodMart PLC', role:'buyer',      ipAddress:'102.89.4.12', timestamp:'2024-10-13T10:05:44Z',severity:'medium',details:{resolution:'refund_issued'}},
  {_id:'al7',action:'broadcast.sent',  actor:'Admin (Femi)',targetUser:'All Users',     role:'system',     ipAddress:'197.211.60.4',timestamp:'2024-10-12T09:00:00Z',severity:'low',  details:{title:'v19 Platinum Features Live'}},
  {_id:'al8',action:'payout.held',     actor:'Admin (Seun)',targetUser:'SwiftMove Ltd', role:'transporter',ipAddress:'102.89.4.12', timestamp:'2024-10-12T15:30:22Z',severity:'high',  details:{reason:'Dispute DSP-00041 pending'}},
];
const ACTION_COLORS={kyc:'blue',payout:'green',user:'red',config:'purple',dispute:'amber',broadcast:'indigo'};
const SEV_COLORS={low:'green',medium:'amber',high:'red'};
const getActionColor=a=>{const prefix=a.split('.')[0];return ACTION_COLORS[prefix]||'gray';};

export default function AdminAuditLogsPage() {
  const [logs,setLogs]=useState(DEMO);
  const [search,setSearch]=useState('');
  const [filterSev,setFilterSev]=useState('');
  const [filterAction,setFilterAction]=useState('');
  const [page,setPage]=useState(1);
  const PER_PAGE=10;

  useEffect(()=>{
    v19Api.auditLogs().then(r=>{if(r.data?.data?.logs?.length)setLogs(r.data.data.logs);}).catch(()=>{});
  },[]);

  const filtered=logs.filter(l=>{
    const matchSearch=!search||(l.action+l.actor+l.targetUser).toLowerCase().includes(search.toLowerCase());
    const matchSev=!filterSev||l.severity===filterSev;
    const matchAction=!filterAction||l.action.startsWith(filterAction);
    return matchSearch&&matchSev&&matchAction;
  });
  const paginated=filtered.slice((page-1)*PER_PAGE,page*PER_PAGE);
  const total=Math.ceil(filtered.length/PER_PAGE);

  const exportCSV=()=>{
    const headers='Action,Actor,Target,Severity,Timestamp,IP';
    const rows=filtered.map(l=>`${l.action},${l.actor},${l.targetUser},${l.severity},${l.timestamp},${l.ipAddress}`);
    const csv=[headers,...rows].join('\n');
    const a=document.createElement('a');a.href='data:text/csv;charset=utf-8,'+encodeURIComponent(csv);a.download='audit_logs.csv';a.click();
  };

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-black">📋 Audit Logs</h1><p className="text-sm text-[rgb(var(--c-muted))]">All admin actions · Complete activity trail — v19 Platinum</p></div>
        <Button variant="secondary" size="sm" onClick={exportCSV}>📥 Export CSV</Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Total Actions" value={logs.length} icon="📋" color="blue"/>
        <KPICard title="High Severity" value={logs.filter(l=>l.severity==='high').length} icon="🔴" color="red"    subtitle="Needs attention"/>
        <KPICard title="Today's Actions"value={logs.filter(l=>l.timestamp.startsWith(new Date().toISOString().split('T')[0])).length} icon="⏱️" color="green"/>
        <KPICard title="Unique Admins" value={[...new Set(logs.map(l=>l.actor))].length} icon="👤" color="purple"/>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <input className="px-3 py-2 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-purple-500/30 w-52" placeholder="🔍 Search action, actor, user…" value={search} onChange={e=>setSearch(e.target.value)}/>
        <select className="px-3 py-2 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))]" value={filterSev} onChange={e=>setFilterSev(e.target.value)}>
          <option value="">All Severity</option><option value="high">🔴 High</option><option value="medium">🟡 Medium</option><option value="low">🟢 Low</option>
        </select>
        <select className="px-3 py-2 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))]" value={filterAction} onChange={e=>setFilterAction(e.target.value)}>
          <option value="">All Actions</option>
          {['kyc','payout','user','config','dispute','broadcast'].map(a=><option key={a} value={a}>{a.charAt(0).toUpperCase()+a.slice(1)}</option>)}
        </select>
        <span className="text-xs text-[rgb(var(--c-muted))] self-center">{filtered.length} result{filtered.length!==1?'s':''}</span>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[rgb(var(--c-border))]">
        <table className="w-full text-sm">
          <thead className="bg-[rgb(var(--c-bg))]"><tr className="text-left text-[10px] uppercase text-[rgb(var(--c-muted))]">
            {['Time','Action','Actor','Target','Severity','IP','Details'].map(h=><th key={h} className="py-2.5 px-3 font-bold">{h}</th>)}
          </tr></thead>
          <tbody>
            {paginated.map(l=>(
              <tr key={l._id} className="border-t border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))] transition">
                <td className="py-2.5 px-3 text-[10px] text-[rgb(var(--c-muted))] whitespace-nowrap">{new Date(l.timestamp).toLocaleString('en-NG',{dateStyle:'short',timeStyle:'short'})}</td>
                <td className="py-2.5 px-3"><Badge color={getActionColor(l.action)} size="xs">{l.action}</Badge></td>
                <td className="py-2.5 px-3 font-medium whitespace-nowrap">{l.actor}</td>
                <td className="py-2.5 px-3 text-[rgb(var(--c-muted))] whitespace-nowrap">{l.targetUser}</td>
                <td className="py-2.5 px-3"><Badge color={SEV_COLORS[l.severity]} dot size="xs">{l.severity}</Badge></td>
                <td className="py-2.5 px-3 text-[10px] font-mono text-[rgb(var(--c-muted))]">{l.ipAddress}</td>
                <td className="py-2.5 px-3 text-[10px] text-[rgb(var(--c-muted))] max-w-[160px] truncate">{Object.entries(l.details||{}).map(([k,v])=>`${k}: ${v}`).join(' · ')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {total>1&&(
        <div className="flex items-center justify-between">
          <p className="text-xs text-[rgb(var(--c-muted))]">Page {page} of {total}</p>
          <div className="flex gap-2">
            <Button variant="secondary" size="xs" onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={page===1}>← Prev</Button>
            <Button variant="secondary" size="xs" onClick={()=>setPage(p=>Math.min(total,p+1))} disabled={page===total}>Next →</Button>
          </div>
        </div>
      )}
    </div>
  );
}
