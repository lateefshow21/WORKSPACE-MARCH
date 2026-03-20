import { useState } from 'react';
import { Badge, Button, DataCard, KPICard, Modal, Tabs } from '../../components/ui/index.jsx';
import { useToast } from '../../context/ToastContext.jsx';

const DEMO = [
  { _id:'c1', contractNumber:'CTR-002411', title:'Rice Supply — Q4 2023', buyer:{name:'FoodMart PLC'}, type:'forward_contract', value:1200000, qtyKg:250, unit:'50kg bags', crop:'Rice FARO 44', deliveryDate:'2023-12-15', status:'active', signedAt:'2023-09-01', conditions:'Grade A, moisture <13%, delivered Abuja' },
  { _id:'c2', contractNumber:'CTR-002400', title:'Annual Spice Supply — Chilli', buyer:{name:'SpiceWorld Ltd'}, type:'annual_supply', value:3600000, qtyKg:1200, unit:'kg', crop:'Dried Red Chilli', deliveryDate:'2024-06-30', status:'active', signedAt:'2023-07-01', conditions:'Cayenne Grade Premium, export quality' },
  { _id:'c3', contractNumber:'CTR-002395', title:'Moringa Powder — Trial Batch', buyer:{name:'HealthFirst NG'}, type:'spot_delivery', value:190000, qtyKg:50, unit:'kg', crop:'Moringa Powder', deliveryDate:'2023-11-01', status:'pending_signature', signedAt:null, conditions:'Organic certified, lab tested' },
];

export default function FarmerContractsPage() {
  const { toast } = useToast();
  const [contracts, setContracts] = useState(DEMO);
  const [selected, setSelected] = useState(null);
  const [tab, setTab] = useState('active');

  const filtered = tab === 'all' ? contracts : contracts.filter(c => c.status === (tab === 'active' ? 'active' : 'pending_signature'));

  const sign = (c) => {
    setContracts(p => p.map(x => x._id===c._id ? {...x,status:'active',signedAt:new Date().toISOString()} : x));
    toast.success(`Contract ${c.contractNumber} signed!`);
    setSelected(null);
  };

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">📄 My Contracts</h1><p className="text-sm text-[rgb(var(--c-muted))]">Forward contracts, annual supply agreements, and spot deliveries</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Active" value={contracts.filter(c=>c.status==='active').length} icon="📄" color="green"/>
        <KPICard title="Pending Signature" value={contracts.filter(c=>c.status==='pending_signature').length} icon="✍️" color="amber" subtitle="Action needed"/>
        <KPICard title="Total Contract Value" value={`₦${contracts.filter(c=>c.status==='active').reduce((s,c)=>s+c.value,0).toLocaleString()}`} icon="💰" color="teal"/>
        <KPICard title="Total" value={contracts.length} icon="📋" color="blue"/>
      </div>
      <Tabs tabs={[{value:'active',label:'✅ Active'},{value:'pending',label:'✍️ Pending'},{value:'all',label:'All'}]} active={tab} onChange={setTab}/>
      <div className="space-y-3">
        {filtered.map(c => (
          <div key={c._id} className={`bg-[rgb(var(--c-surface))] rounded-2xl border-2 p-4 transition cursor-pointer hover:shadow-md ${c.status==='pending_signature'?'border-amber-200 dark:border-amber-900/40':'border-[rgb(var(--c-border))] hover:border-green-200'}`} onClick={()=>setSelected(c)}>
            <div className="flex items-start justify-between mb-2">
              <div>
                <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                  <code className="text-[10px] font-mono font-bold text-green-700">{c.contractNumber}</code>
                  <Badge color={c.status==='active'?'green':c.status==='pending_signature'?'amber':'gray'} dot size="xs">{c.status.replace(/_/g,' ')}</Badge>
                  <Badge color="blue" size="xs" className="capitalize">{c.type.replace(/_/g,' ')}</Badge>
                </div>
                <p className="font-extrabold">{c.title}</p>
                <p className="text-[10px] text-[rgb(var(--c-muted))]">Buyer: <strong>{c.buyer?.name}</strong> · Delivery: {new Date(c.deliveryDate).toLocaleDateString()}</p>
              </div>
              <div className="text-right shrink-0 ml-2">
                <p className="text-xl font-extrabold text-green-600">₦{Number(c.value).toLocaleString()}</p>
                <p className="text-[9px] text-[rgb(var(--c-muted))]">{c.qtyKg} {c.unit}</p>
              </div>
            </div>
            {c.status === 'pending_signature' && <div className="mt-2 flex gap-2" onClick={e=>e.stopPropagation()}><button onClick={()=>sign(c)} className="px-3 py-1.5 text-[10px] font-bold bg-green-600 text-white rounded-xl hover:bg-green-700">✍️ Sign Contract</button></div>}
          </div>
        ))}
      </div>

      <Modal isOpen={!!selected} onClose={()=>setSelected(null)} title={selected?.contractNumber||''} size="lg">
        {selected && (
          <div className="space-y-4">
            <p className="font-extrabold text-lg">{selected.title}</p>
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[['Buyer',selected.buyer?.name],['Crop',selected.crop],['Quantity',`${selected.qtyKg} ${selected.unit}`],['Contract Value',`₦${Number(selected.value).toLocaleString()}`],['Type',selected.type.replace(/_/g,' ')],['Delivery Date',new Date(selected.deliveryDate).toLocaleDateString()],['Signed',selected.signedAt?new Date(selected.signedAt).toLocaleDateString():'Awaiting signature'],['Status',selected.status.replace(/_/g,' ')]].map(([k,v])=>(
                <div key={k} className="bg-[rgb(var(--c-bg))] rounded-xl p-2.5"><p className="text-[9px] text-[rgb(var(--c-muted))] uppercase mb-0.5">{k}</p><p className="font-bold capitalize">{v}</p></div>
              ))}
            </div>
            {selected.conditions && <div className="bg-green-50 dark:bg-green-900/10 border border-green-200 rounded-xl p-3"><p className="text-[9px] text-green-700 uppercase font-bold mb-1">Delivery Conditions</p><p className="text-sm">{selected.conditions}</p></div>}
            {selected.status==='pending_signature' && <Button fullWidth onClick={()=>sign(selected)}>✍️ Sign & Activate Contract</Button>}
          </div>
        )}
      </Modal>
    </div>
  );
}
