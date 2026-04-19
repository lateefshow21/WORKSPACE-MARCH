import { useState } from 'react';
const LOGS = [
  {id:'al1',action:'KYC Approved',actor:'Admin Charles',target:'SpiceWorld Export Ltd',role:'buyer',timestamp:'2024-10-15 14:22',severity:'info',ip:'196.47.200.x'},
  {id:'al2',action:'Payout Processed',actor:'Admin Grace',target:'Agrifuture Farm — ₦1,892,000',role:'farmer',timestamp:'2024-10-14 11:05',severity:'success',ip:'41.190.120.x'},
  {id:'al3',action:'Config Changed',actor:'Admin Charles',target:'Fee: farmerCommission 2.5%→3%',role:'system',timestamp:'2024-10-13 09:40',severity:'warning',ip:'196.47.200.x'},
  {id:'al4',action:'User Suspended',actor:'Admin Grace',target:'buyer: badactor@example.com',role:'buyer',timestamp:'2024-10-12 16:15',severity:'error',ip:'41.190.120.x'},
  {id:'al5',action:'Broadcast Sent',actor:'Admin Charles',target:'Platform Maintenance Notice — 2,419 recipients',role:'system',timestamp:'2024-10-15 09:00',severity:'info',ip:'196.47.200.x'},
  {id:'al6',action:'Payout Held',actor:'Admin Grace',target:'Kola Express — ₦92,000 (Dispute DSP-002400)',role:'transporter',timestamp:'2024-10-12 14:20',severity:'warning',ip:'41.190.120.x'},
  {id:'al7',action:'KYC Rejected',actor:'Admin Charles',target:'User ID: 649e... (incomplete docs)',role:'farmer',timestamp:'2024-10-11 10:30',severity:'error',ip:'196.47.200.x'},
  {id:'al8',action:'Admin Login',actor:'Admin Charles',target:'Session started',role:'admin',timestamp:'2024-10-15 08:55',severity:'info',ip:'196.47.200.x'},
];
const sevStyle={info:'bg-blue-100 text-blue-700',success:'bg-green-100 text-green-700',warning:'bg-yellow-100 text-yellow-700',error:'bg-red-100 text-red-700'};

export default function AdminAuditLogsPage() {
  const [search, setSearch] = useState('');
  const [sev, setSev] = useState('all');
  const filtered = LOGS.filter(l=>(sev==='all'||l.severity===sev)&&(!search||l.action.toLowerCase().includes(search.toLowerCase())||l.target.toLowerCase().includes(search.toLowerCase())||l.actor.toLowerCase().includes(search.toLowerCase())));

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[rgb(var(--c-text))]">Audit Logs <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 ml-2">v17</span></h1>
          <p className="text-sm text-[rgb(var(--c-muted))]">Full audit trail of all admin actions and system events</p>
        </div>
        <button className="px-4 py-2 border border-[rgb(var(--c-border))] text-[rgb(var(--c-text))] rounded-lg text-sm font-medium hover:bg-gray-50">⬇️ Export CSV</button>
      </div>

      <div className="flex gap-3 flex-wrap">
        <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search actions, actors, targets..." className="flex-1 min-w-[200px] border border-[rgb(var(--c-border))] rounded-lg px-3 py-2 text-sm bg-[rgb(var(--c-bg))] text-[rgb(var(--c-text))]"/>
        <select value={sev} onChange={e=>setSev(e.target.value)} className="border border-[rgb(var(--c-border))] rounded-lg px-3 py-2 text-sm bg-[rgb(var(--c-bg))] text-[rgb(var(--c-text))]">
          <option value="all">All Severity</option><option value="info">Info</option><option value="success">Success</option><option value="warning">Warning</option><option value="error">Error</option>
        </select>
      </div>

      <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl overflow-hidden">
        <div className="divide-y divide-[rgb(var(--c-border))]">
          {filtered.length===0 && <div className="px-5 py-10 text-center text-[rgb(var(--c-muted))]">No logs match your filter.</div>}
          {filtered.map(log=>(
            <div key={log.id} className="flex items-start gap-3 px-5 py-4 hover:bg-[rgb(var(--c-bg))] transition-colors">
              <span className={`mt-0.5 text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${sevStyle[log.severity]}`}>{log.severity}</span>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm text-[rgb(var(--c-text))]">{log.action}</div>
                <div className="text-xs text-[rgb(var(--c-muted))] truncate">{log.target}</div>
              </div>
              <div className="text-right flex-shrink-0">
                <div className="text-xs font-medium text-[rgb(var(--c-text))]">{log.actor}</div>
                <div className="text-xs text-[rgb(var(--c-muted))]">{log.timestamp}</div>
                <div className="text-xs text-[rgb(var(--c-muted))]">{log.ip}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
