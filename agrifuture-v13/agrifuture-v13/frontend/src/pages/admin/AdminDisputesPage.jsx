import { useState } from 'react';
import { Badge, Button, DataCard, KPICard, Tabs } from '../../components/ui/index.jsx';
import { useToast } from '../../context/ToastContext.jsx';
const DISPUTES = [
  {id:'DSP-2411',type:'quality',priority:'high',by:'FoodMart PLC (buyer)',against:'Agrifuture Farm (farmer)',title:'Rice quality below Grade B specification — 400 bags',amount:1920000,created:'Oct 13',status:'open',age:'3d'},
  {id:'DSP-2408',type:'delivery',priority:'medium',by:"Mama's Kitchen (buyer)",against:'ABC Haulage (transporter)',title:'3-day late delivery, produce spoiled — 50 crates',amount:92000,created:'Oct 10',status:'under_review',age:'6d'},
  {id:'DSP-2405',type:'payment',priority:'low',by:'Plateau Farms (farmer)',against:'Kano Wholesale Ltd (buyer)',title:'Invoice unpaid after 30 days — overdue',amount:232000,created:'Oct 8',status:'open',age:'8d'},
  {id:'DSP-2400',type:'quality',priority:'medium',by:'SpiceWorld UK (buyer)',against:'GreenHarvest Ltd (farmer)',title:'Moisture content above specification in chilli shipment',amount:672000,created:'Oct 5',status:'resolved',age:'11d'},
];
const PC = {high:'red',medium:'amber',low:'gray'};
const SC = {open:'red',under_review:'amber',resolved:'green',closed:'gray'};
export default function AdminDisputesPage() {
  const { toast } = useToast();
  const [tab, setTab] = useState('open');
  const filtered = tab==='all' ? DISPUTES : DISPUTES.filter(d=>(tab==='open'?['open','under_review'].includes(d.status):d.status===tab));
  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">⚖️ Disputes</h1><p className="text-sm text-[rgb(var(--c-muted))]">Review and resolve platform disputes between parties</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Open Disputes" value={DISPUTES.filter(d=>d.status==='open').length} icon="⚖️" color="red"/>
        <KPICard title="Under Review" value={DISPUTES.filter(d=>d.status==='under_review').length} icon="🔍" color="amber"/>
        <KPICard title="Resolved (Oct)" value={DISPUTES.filter(d=>d.status==='resolved').length} icon="✅" color="green"/>
        <KPICard title="Claimed Amount" value="₦2.92M" icon="💰" color="teal"/>
      </div>
      <Tabs tabs={[{value:'open',label:'🔴 Open'},{value:'resolved',label:'✅ Resolved'},{value:'all',label:'All'}]} active={tab} onChange={setTab}/>
      <div className="space-y-4">
        {filtered.map(d=>(
          <div key={d.id} className={`p-4 rounded-2xl border ${d.priority==='high'?'border-red-300 bg-red-50/10':'border-[rgb(var(--c-border))]'}`}>
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <code className="text-[9px] font-mono text-purple-600">{d.id}</code>
                  <Badge color={PC[d.priority]} size="xs">{d.priority} priority</Badge>
                  <Badge color="gray" size="xs" className="capitalize">{d.type}</Badge>
                  <Badge color={SC[d.status]} dot size="xs">{d.status.replace('_',' ')}</Badge>
                </div>
                <p className="font-extrabold text-sm mb-1">{d.title}</p>
                <div className="text-[9px] text-[rgb(var(--c-muted))] space-y-0.5">
                  <p>Raised by: {d.by}</p>
                  <p>Against: {d.against}</p>
                  <p>Claimed amount: <strong className="text-amber-600">₦{d.amount.toLocaleString()}</strong> · {d.age} old</p>
                </div>
              </div>
            </div>
            <div className="flex gap-2 flex-wrap">
              <button onClick={()=>toast({type:'success',title:`Assigned to you — ${d.id}`})} className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-[9px] font-bold rounded-xl transition">Assign to Me</button>
              <button onClick={()=>toast({type:'info',title:`Opening dispute thread ${d.id}`})} className="px-3 py-1.5 border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))] text-[9px] font-bold rounded-xl transition">View Thread</button>
              {d.status!=='resolved' && <button onClick={()=>toast({type:'success',title:`Dispute ${d.id} resolved`})} className="px-3 py-1.5 bg-green-100 hover:bg-green-200 text-green-700 text-[9px] font-bold rounded-xl transition">Resolve</button>}
              <button onClick={()=>toast({type:'warning',title:`Dispute ${d.id} escalated`})} className="px-3 py-1.5 bg-red-100 hover:bg-red-200 text-red-600 text-[9px] font-bold rounded-xl transition">Escalate</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}