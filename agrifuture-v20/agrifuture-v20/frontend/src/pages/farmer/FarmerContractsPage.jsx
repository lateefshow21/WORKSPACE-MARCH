import { useState } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, KPICard, Modal, Tabs } from '../../components/ui/index.jsx';

const DEMO=[
  {_id:'c1',contractId:'CTR-0041',buyer:{name:'FoodMart PLC',phone:'08021000001',rating:4.9},crop:'Rice FARO 44',quantityKg:6000,pricePerKg:4650,totalValue:27900000,startDate:'Nov 1, 2024',endDate:'Oct 31, 2025',deliveryFrequency:'monthly',deliveryQtyKg:500,status:'active',farmerSigned:true,buyerSigned:true,milestonesCompleted:2,totalMilestones:12,paidToDate:9300000,nextDelivery:'Nov 1, 2024',notes:'Monthly delivery 500kg. Grade A certified bags required.'},
  {_id:'c2',contractId:'CTR-0038',buyer:{name:'SpiceWorld Export',phone:'08022000002',rating:4.8},crop:'Dried Chilli',quantityKg:2400,pricePerKg:2300,totalValue:5520000,startDate:'Oct 1, 2024',endDate:'Mar 31, 2025',deliveryFrequency:'fortnightly',deliveryQtyKg:200,status:'active',farmerSigned:true,buyerSigned:true,milestonesCompleted:4,totalMilestones:12,paidToDate:1840000,nextDelivery:'Oct 28, 2024',notes:'Export quality. Must include phytosanitary cert.'},
  {_id:'c3',contractId:'CTR-0035',buyer:{name:'HealthVeg Stores',phone:'08023000003',rating:4.7},crop:'Moringa Leaf',quantityKg:1200,pricePerKg:1150,totalValue:1380000,startDate:'Sep 1, 2024',endDate:'Feb 28, 2025',deliveryFrequency:'monthly',deliveryQtyKg:200,status:'pending_signature',farmerSigned:false,buyerSigned:true,milestonesCompleted:0,totalMilestones:6,paidToDate:0,nextDelivery:'Nov 1, 2024',notes:'Organic cert required. Leaf or powder acceptable.'},
];
const STATUS_META={active:{color:'green',label:'Active'},pending_signature:{color:'amber',label:'Pending Signature'},expired:{color:'gray',label:'Expired'},terminated:{color:'red',label:'Terminated'}};

export default function FarmerContractsPage() {
  const {toast}=useToast();
  const [contracts,setContracts]=useState(DEMO);
  const [tab,setTab]=useState('all');
  const [detailModal,setDetailModal]=useState(null);
  const [signModal,setSignModal]=useState(null);
  const [milestoneModal,setMilestoneModal]=useState(null);
  const [milestoneNote,setMilestoneNote]=useState('');
  const [signing,setSigning]=useState(false);

  const sign=async()=>{
    setSigning(true);
    await new Promise(r=>setTimeout(r,800));
    setContracts(p=>p.map(c=>c._id===signModal._id?{...c,farmerSigned:true,status:'active'}:c));
    toast.success('Contract signed! Agreement is now active.'); setSignModal(null); setSigning(false);
  };
  const completeMilestone=async()=>{
    setContracts(p=>p.map(c=>c._id===milestoneModal._id?{...c,milestonesCompleted:c.milestonesCompleted+1,paidToDate:c.paidToDate+(c.pricePerKg*c.deliveryQtyKg)}:c));
    toast.success('Milestone marked complete. Payment will be released.'); setMilestoneModal(null); setMilestoneNote('');
  };

  const displayed=tab==='all'?contracts:contracts.filter(c=>c.status===tab);
  const totalValue=contracts.reduce((s,c)=>s+c.totalValue,0);
  const totalPaid=contracts.reduce((s,c)=>s+c.paidToDate,0);
  const inp="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition";

  return (
    <div className="space-y-5 p-4 max-w-6xl mx-auto">
      <div><h1 className="text-2xl font-black">📄 Farm Contracts</h1><p className="text-sm text-[rgb(var(--c-muted))]">Long-term supply agreements · Milestones · Payments — v20 Ultimate</p></div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-4 text-white"><p className="text-xs font-semibold opacity-80 mb-1">Total Contract Value</p><p className="text-2xl font-extrabold">₦{(totalValue/1000000).toFixed(1)}M</p></div>
        <KPICard title="Paid to Date" value={`₦${(totalPaid/1000000).toFixed(1)}M`} icon="✅" color="green"/>
        <KPICard title="Active"       value={contracts.filter(c=>c.status==='active').length} icon="📄" color="blue"/>
        <KPICard title="Pending Sign" value={contracts.filter(c=>c.status==='pending_signature').length} icon="✍️" color="amber" subtitle="Needs your signature"/>
      </div>

      {contracts.some(c=>c.status==='pending_signature'&&!c.farmerSigned)&&(
        <div className="flex items-center gap-2 px-4 py-2.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-sm dark:bg-amber-900/10 dark:border-amber-800 dark:text-amber-300">
          <span>✍️</span><span>You have unsigned contract(s) awaiting your signature</span>
        </div>
      )}

      <Tabs tabs={[{value:'all',label:'All'},{value:'active',label:'Active'},{value:'pending_signature',label:'Pending'}]} active={tab} onChange={setTab}/>

      <div className="space-y-4">
        {displayed.map(c=>{
          const sm=STATUS_META[c.status]||{color:'gray',label:c.status};
          const progress=c.totalMilestones?Math.round(c.milestonesCompleted/c.totalMilestones*100):0;
          return (
            <div key={c._id} className={`p-4 rounded-2xl border-2 transition ${c.status==='pending_signature'?'border-amber-300 bg-amber-50/20 dark:bg-amber-900/10':c.status==='active'?'border-green-200':'border-[rgb(var(--c-border))]'}`}>
              <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1 flex-wrap"><code className="text-[10px] font-mono text-blue-600">{c.contractId}</code><Badge color={sm.color} size="xs">{sm.label}</Badge></div>
                  <p className="font-bold">{c.crop} — {(c.quantityKg/1000).toFixed(0)}t supply</p>
                  <p className="text-xs text-[rgb(var(--c-muted))]">Buyer: {c.buyer?.name} · ₦{c.pricePerKg.toLocaleString()}/kg · {c.deliveryFrequency}</p>
                  <p className="text-xs text-[rgb(var(--c-muted))]">{c.startDate} → {c.endDate} · Next: {c.nextDelivery}</p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-black text-indigo-600">₦{(c.totalValue/1000000).toFixed(1)}M</p>
                  <p className="text-xs text-green-600">₦{(c.paidToDate/1000000).toFixed(1)}M received</p>
                </div>
              </div>
              <div className="mb-3">
                <div className="flex justify-between text-[10px] mb-1"><span className="text-[rgb(var(--c-muted))]">Milestones {c.milestonesCompleted}/{c.totalMilestones}</span><span className="font-bold">{progress}%</span></div>
                <div className="h-2 bg-[rgb(var(--c-bg))] rounded-full"><div className="h-full rounded-full bg-green-500 transition-all" style={{width:`${progress}%`}}/></div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" size="xs" onClick={()=>setDetailModal(c)}>👁 View Details</Button>
                {c.status==='pending_signature'&&!c.farmerSigned&&<Button size="xs" onClick={()=>setSignModal(c)}>✍️ Sign Contract</Button>}
                {c.status==='active'&&<Button variant="secondary" size="xs" onClick={()=>{setMilestoneModal(c);setMilestoneNote('');}}>✅ Mark Delivery Done</Button>}
              </div>
            </div>
          );
        })}
        {displayed.length===0&&<div className="text-center py-12 text-[rgb(var(--c-muted))]"><div className="text-4xl mb-2">📄</div><p>No contracts here.</p></div>}
      </div>

      {/* Detail Modal */}
      <Modal isOpen={!!detailModal} onClose={()=>setDetailModal(null)} title={`📄 ${detailModal?.contractId}`} size="md">
        {detailModal&&(<div className="space-y-4">
          <div className="grid grid-cols-2 gap-2 text-sm">
            {[{l:'Crop',v:detailModal.crop},{l:'Buyer',v:detailModal.buyer?.name},{l:'Total Qty',v:`${(detailModal.quantityKg/1000).toFixed(0)}t`},{l:'Price',v:`₦${detailModal.pricePerKg.toLocaleString()}/kg`},{l:'Total Value',v:`₦${detailModal.totalValue.toLocaleString()}`},{l:'Paid',v:`₦${detailModal.paidToDate.toLocaleString()}`},{l:'Frequency',v:detailModal.deliveryFrequency},{l:'Per Delivery',v:`${detailModal.deliveryQtyKg}kg`}].map(x=>(
              <div key={x.l} className="p-2 bg-[rgb(var(--c-bg))] rounded-xl"><p className="text-[10px] text-[rgb(var(--c-muted))]">{x.l}</p><p className="font-semibold">{x.v}</p></div>
            ))}
          </div>
          {detailModal.notes&&<div className="p-3 bg-blue-50 dark:bg-blue-900/10 rounded-xl text-xs"><p className="font-bold mb-1">📝 Notes</p><p>{detailModal.notes}</p></div>}
          <div className="flex gap-2 text-xs">
            <span className={`px-3 py-1 rounded-full font-semibold ${detailModal.farmerSigned?'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400':'bg-amber-100 text-amber-700'}`}>Farmer: {detailModal.farmerSigned?'Signed':'Not signed'}</span>
            <span className={`px-3 py-1 rounded-full font-semibold ${detailModal.buyerSigned?'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400':'bg-amber-100 text-amber-700'}`}>Buyer: {detailModal.buyerSigned?'Signed':'Not signed'}</span>
          </div>
        </div>)}
      </Modal>

      {/* Sign Modal */}
      <Modal isOpen={!!signModal} onClose={()=>setSignModal(null)} title="✍️ Sign Contract" size="sm">
        {signModal&&(<div className="space-y-3">
          <div className="p-3 bg-indigo-50 dark:bg-indigo-900/10 rounded-xl text-sm">
            <p className="font-bold text-indigo-700 mb-1">{signModal.crop} — {signModal.buyer?.name}</p>
            <p>Total value: ₦{signModal.totalValue.toLocaleString()} over {signModal.totalMilestones} deliveries.</p>
          </div>
          <div className="p-3 bg-amber-50 dark:bg-amber-900/10 rounded-xl text-xs text-amber-800 dark:text-amber-300">
            By signing, you commit to fulfilling {signModal.totalMilestones} deliveries of {signModal.deliveryQtyKg}kg {signModal.deliveryFrequency}. This is a legally binding agreement.
          </div>
          <div className="flex gap-2 justify-end pt-1">
            <Button variant="secondary" size="sm" onClick={()=>setSignModal(null)}>Cancel</Button>
            <Button size="sm" loading={signing} onClick={sign}>✍️ Sign & Activate</Button>
          </div>
        </div>)}
      </Modal>

      {/* Milestone Modal */}
      <Modal isOpen={!!milestoneModal} onClose={()=>setMilestoneModal(null)} title="✅ Mark Delivery Complete" size="sm">
        {milestoneModal&&(<div className="space-y-3">
          <div className="p-3 bg-green-50 dark:bg-green-900/10 rounded-xl text-sm">
            <p className="font-bold text-green-700">Delivery #{milestoneModal.milestonesCompleted+1} of {milestoneModal.totalMilestones}</p>
            <p className="mt-1">{milestoneModal.deliveryQtyKg}kg {milestoneModal.crop} · ₦{(milestoneModal.pricePerKg*milestoneModal.deliveryQtyKg).toLocaleString()} will be released</p>
          </div>
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase">Delivery Note (optional)</label><textarea className={inp} rows={2} value={milestoneNote} onChange={e=>setMilestoneNote(e.target.value)} placeholder="e.g. Delivered to Lagos depot, signed by Emeka"/></div>
          <div className="flex gap-2 justify-end"><Button variant="secondary" size="sm" onClick={()=>setMilestoneModal(null)}>Cancel</Button><Button size="sm" onClick={completeMilestone}>✅ Confirm Delivery</Button></div>
        </div>)}
      </Modal>
    </div>
  );
}
