import { useState } from 'react';
import { Badge, Button, DataCard, KPICard } from '../../components/ui/index.jsx';
import { useToast } from '../../context/ToastContext.jsx';
const HISTORY = [
  {id:'BC-001',title:'System maintenance tonight 11pm–1am',target:'all',channel:'email+push',sent:'Oct 14',recipients:2419,status:'sent'},
  {id:'BC-002',title:'New feature: Live shipment tracking',target:'transporter,buyer',channel:'push',sent:'Oct 10',recipients:1159,status:'sent'},
  {id:'BC-003',title:'Reminder: Verify your farmer profile',target:'farmer',channel:'email',sent:'Oct 8',recipients:1248,status:'sent'},
];
export default function AdminBroadcastPage() {
  const { toast } = useToast();
  const [msg, setMsg] = useState({title:'',body:'',target:'all',channel:'email'});
  const send = () => { if(!msg.title||!msg.body) return toast({type:'error',title:'Fill in title and message'}); toast({type:'success',title:`📢 Broadcast sent to all ${msg.target} users`}); };
  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">📢 Broadcast</h1><p className="text-sm text-[rgb(var(--c-muted))]">Send announcements to platform users by role</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Total Users" value="2,419" icon="👥" color="purple"/>
        <KPICard title="Farmers" value="1,248" icon="👨‍🌾" color="green"/>
        <KPICard title="Buyers" value="842" icon="🛍️" color="blue"/>
        <KPICard title="Transporters" value="317" icon="🚛" color="amber"/>
      </div>
      <DataCard title="📢 New Broadcast">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 max-w-2xl">
          <div>
            <label className="block text-xs font-semibold text-[rgb(var(--c-muted))] mb-1">Title</label>
            <input value={msg.title} onChange={e=>setMsg(m=>({...m,title:e.target.value}))} placeholder="Broadcast title…" className="w-full px-3 py-2.5 rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-purple-500/30 text-sm"/>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[rgb(var(--c-muted))] mb-1">Target Audience</label>
            <select value={msg.target} onChange={e=>setMsg(m=>({...m,target:e.target.value}))} className="w-full px-3 py-2.5 rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none text-sm">
              <option value="all">All Users (2,419)</option>
              <option value="farmer">Farmers only (1,248)</option>
              <option value="buyer">Buyers only (842)</option>
              <option value="transporter">Transporters only (317)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[rgb(var(--c-muted))] mb-1">Channel</label>
            <select value={msg.channel} onChange={e=>setMsg(m=>({...m,channel:e.target.value}))} className="w-full px-3 py-2.5 rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none text-sm">
              <option value="email">Email</option>
              <option value="push">Push notification</option>
              <option value="email+push">Email + Push</option>
              <option value="sms">SMS</option>
            </select>
          </div>
          <div className="lg:col-span-2">
            <label className="block text-xs font-semibold text-[rgb(var(--c-muted))] mb-1">Message</label>
            <textarea rows={4} value={msg.body} onChange={e=>setMsg(m=>({...m,body:e.target.value}))} placeholder="Write your broadcast message…" className="w-full px-3 py-2.5 rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-purple-500/30 text-sm resize-none"/>
          </div>
        </div>
        <Button className="mt-4 bg-purple-600 hover:bg-purple-700" onClick={send}>📢 Send Broadcast</Button>
      </DataCard>
      <DataCard title="📋 Broadcast History">
        <div className="space-y-3">
          {HISTORY.map(b=>(
            <div key={b.id} className="flex items-center gap-3 p-3 rounded-2xl border border-[rgb(var(--c-border))]">
              <div className="flex-1 min-w-0">
                <p className="font-bold text-xs">{b.title}</p>
                <div className="flex gap-2 mt-0.5">
                  <Badge color="purple" size="xs">{b.target}</Badge>
                  <Badge color="blue" size="xs">{b.channel}</Badge>
                  <span className="text-[8px] text-[rgb(var(--c-muted))]">{b.recipients.toLocaleString()} recipients · {b.sent}</span>
                </div>
              </div>
              <Badge color="green" dot size="xs">{b.status}</Badge>
            </div>
          ))}
        </div>
      </DataCard>
    </div>
  );
}