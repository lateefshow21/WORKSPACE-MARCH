import { useState } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { Badge, Button, DataCard, KPICard, Tabs } from '../../components/ui/index.jsx';
import { useToast } from '../../context/ToastContext.jsx';

const ROLE_DISPUTES = {
  farmer: [
    {id:'DSP-2408',type:'payment',priority:'medium',by:'Me (farmer)',against:'Kano Wholesale Ltd (buyer)',title:'Invoice overdue — ₦232K unpaid for 35 days',created:'Oct 8',status:'open',messages:2},
  ],
  buyer: [
    {id:'DSP-2411',type:'quality',priority:'high',by:'Me (buyer)',against:'Agrifuture Farm (farmer)',title:'Rice quality below Grade B specification — 400 bags',created:'Oct 13',status:'open',messages:4},
  ],
  transporter: [
    {id:'DSP-2400',type:'payment',priority:'low',by:'Me (transporter)',against:'FoodMart PLC (buyer)',title:'Delivery payment held for 15+ days',created:'Oct 5',status:'under_review',messages:3},
  ],
  admin: [
    {id:'DSP-2411',type:'quality',priority:'high',by:'FoodMart PLC',against:'Agrifuture Farm',title:'Rice quality below Grade B',created:'Oct 13',status:'open',messages:4},
    {id:'DSP-2408',type:'delivery',priority:'medium',by:"Mama's Kitchen",against:'ABC Haulage',title:'Late delivery, produce spoiled',created:'Oct 10',status:'under_review',messages:6},
    {id:'DSP-2400',type:'payment',priority:'low',by:'Plateau Farms',against:'Kano Wholesale',title:'Invoice unpaid after 30 days',created:'Oct 8',status:'open',messages:2},
  ],
};

const PC = {high:'red',medium:'amber',low:'gray'};
const SC = {open:'red',under_review:'amber',resolved:'green',closed:'gray'};
const DISPUTE_TYPES = ['quality','quantity','payment','delivery','damage','fraud','other'];

export default function DisputesPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [tab, setTab] = useState('my');
  const [showNew, setShowNew] = useState(false);
  const [newD, setNewD] = useState({type:'quality',title:'',description:'',claimedAmount:''});
  const [selected, setSelected] = useState(null);

  const disputes = ROLE_DISPUTES[user?.role] || [];

  const submit = () => {
    if (!newD.title || !newD.description) return toast({type:'error',title:'Fill in all required fields'});
    toast({type:'success', title:'Dispute submitted!', message:'Our team will review within 24 hours'});
    setShowNew(false);
  };

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black">⚖️ Disputes</h1>
          <p className="text-sm text-[rgb(var(--c-muted))]">Raise and track disputes with other platform participants</p>
        </div>
        <Button onClick={()=>setShowNew(v=>!v)}>+ Raise Dispute</Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="My Disputes" value={disputes.length} icon="⚖️" color="red"/>
        <KPICard title="Open" value={disputes.filter(d=>d.status==='open').length} icon="🔴" color="red"/>
        <KPICard title="Under Review" value={disputes.filter(d=>d.status==='under_review').length} icon="🔍" color="amber"/>
        <KPICard title="Resolved" value={disputes.filter(d=>d.status==='resolved').length} icon="✅" color="green"/>
      </div>

      {/* New Dispute Form */}
      {showNew && (
        <DataCard title="📝 Raise New Dispute">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 max-w-2xl">
            <div>
              <label className="block text-xs font-semibold text-[rgb(var(--c-muted))] mb-1">Dispute Type *</label>
              <select value={newD.type} onChange={e=>setNewD(d=>({...d,type:e.target.value}))} className="w-full px-3 py-2.5 rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none text-sm">
                {DISPUTE_TYPES.map(t=><option key={t} value={t} className="capitalize">{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[rgb(var(--c-muted))] mb-1">Claimed Amount (₦)</label>
              <input type="number" value={newD.claimedAmount} onChange={e=>setNewD(d=>({...d,claimedAmount:e.target.value}))} placeholder="0" className="w-full px-3 py-2.5 rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-red-500/30 text-sm"/>
            </div>
            <div className="lg:col-span-2">
              <label className="block text-xs font-semibold text-[rgb(var(--c-muted))] mb-1">Title *</label>
              <input value={newD.title} onChange={e=>setNewD(d=>({...d,title:e.target.value}))} placeholder="Brief title for the dispute…" className="w-full px-3 py-2.5 rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-red-500/30 text-sm"/>
            </div>
            <div className="lg:col-span-2">
              <label className="block text-xs font-semibold text-[rgb(var(--c-muted))] mb-1">Description *</label>
              <textarea rows={4} value={newD.description} onChange={e=>setNewD(d=>({...d,description:e.target.value}))} placeholder="Describe the issue in detail — include order IDs, dates, and evidence…" className="w-full px-3 py-2.5 rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-red-500/30 text-sm resize-none"/>
            </div>
          </div>
          <div className="flex gap-3 mt-4">
            <Button variant="secondary" onClick={()=>setShowNew(false)}>Cancel</Button>
            <Button onClick={submit} className="bg-red-600 hover:bg-red-700">Submit Dispute</Button>
          </div>
        </DataCard>
      )}

      {/* Dispute list */}
      <div className="space-y-4">
        {disputes.length === 0 ? (
          <DataCard><div className="text-center py-10"><span className="text-4xl">✅</span><p className="font-bold mt-2">No disputes</p><p className="text-sm text-[rgb(var(--c-muted))]">You have no open disputes. Use the button above to raise one if needed.</p></div></DataCard>
        ) : disputes.map(d=>(
          <div key={d.id} className={`p-4 rounded-2xl border ${d.priority==='high'?'border-red-200 bg-red-50/10 dark:bg-red-900/5':'border-[rgb(var(--c-border))]'}`}>
            <div className="flex items-start justify-between mb-2">
              <div>
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <code className="text-[9px] font-mono text-red-600">{d.id}</code>
                  <Badge color={PC[d.priority]} size="xs">{d.priority}</Badge>
                  <Badge color="gray" size="xs" className="capitalize">{d.type}</Badge>
                  <Badge color={SC[d.status]} dot size="xs">{d.status.replace('_',' ')}</Badge>
                </div>
                <p className="font-extrabold text-sm">{d.title}</p>
                <p className="text-[9px] text-[rgb(var(--c-muted))]">Against: {d.against} · {d.messages} messages · {d.created}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button onClick={()=>setSelected(d)} className="px-3 py-1.5 border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))] text-[9px] font-bold rounded-xl transition">View Thread ({d.messages})</button>
              {d.status==='open' && <button onClick={()=>toast({type:'info',title:'Escalating to admin…'})} className="px-3 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-700 text-[9px] font-bold rounded-xl transition">Escalate</button>}
            </div>
          </div>
        ))}
      </div>

      {/* Dispute Thread Modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={()=>setSelected(null)}>
          <div className="bg-[rgb(var(--c-surface))] rounded-3xl p-6 max-w-lg w-full shadow-2xl" onClick={e=>e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <div><p className="font-extrabold">{selected.id}</p><p className="text-xs text-[rgb(var(--c-muted))]">{selected.title}</p></div>
              <button onClick={()=>setSelected(null)} className="text-[rgb(var(--c-muted))]">✕</button>
            </div>
            <div className="space-y-3 mb-4 max-h-48 overflow-y-auto">
              {[{role:'buyer',msg:'The rice delivered is clearly not Grade B. Multiple bags have moisture content above spec.', time:'Oct 13'},
                {role:'admin',msg:'Thank you for raising this. We've notified the farmer and are reviewing.', time:'Oct 13'},
                {role:'farmer',msg:'We dispute this. Our quality tests showed Grade B. Happy to provide lab results.', time:'Oct 14'},
                {role:'admin',msg:'Both parties: please upload lab certificates by Oct 17 for final resolution.', time:'Oct 14'},
              ].map((m,i)=>(
                <div key={i} className={`p-3 rounded-xl text-xs ${m.role==='admin'?'bg-purple-50 dark:bg-purple-900/10 border border-purple-100':m.role==='buyer'?'bg-blue-50 dark:bg-blue-900/10':'bg-green-50 dark:bg-green-900/10'}`}>
                  <div className="flex items-center gap-2 mb-0.5">
                    <Badge color={m.role==='admin'?'purple':m.role==='buyer'?'blue':'green'} size="xs" className="capitalize">{m.role}</Badge>
                    <span className="text-[8px] text-[rgb(var(--c-muted))]">{m.time}</span>
                  </div>
                  <p>{m.msg}</p>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input placeholder="Add a message…" className="flex-1 px-3 py-2 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-red-500/30"/>
              <Button size="sm" onClick={()=>toast({type:'success',title:'Message sent'})}>Send</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
