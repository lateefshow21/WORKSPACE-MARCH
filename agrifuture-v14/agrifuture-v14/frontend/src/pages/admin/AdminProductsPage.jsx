import { useState } from 'react';
import { Badge, Button, DataCard, KPICard, DataTable, Tabs } from '../../components/ui/index.jsx';
import { useToast } from '../../context/ToastContext.jsx';
const PRODUCTS = [
  {id:'PRD-2411',name:'Moringa Leaf Powder (Organic)',farmer:'Agrifuture Farm',category:'other',price:3800,qty:80,unit:'kg',status:'pending_approval',submitted:'Oct 15'},
  {id:'PRD-2408',name:'Peppers — Mixed (Scotch Bonnet)',farmer:'GreenHarvest Ltd',category:'spice',price:1800,qty:400,unit:'kg',status:'pending_approval',submitted:'Oct 14'},
  {id:'PRD-2405',name:'Irish Potato (Nicola) — Grade A',farmer:'Plateau Farms',category:'tuber',price:680,qty:1200,unit:'kg',status:'pending_approval',submitted:'Oct 13'},
  {id:'PRD-2400',name:'Rice FARO 44 (Milled)',farmer:'Agrifuture Farm',category:'grain',price:4800,qty:600,unit:'50kg bags',status:'approved',submitted:'Oct 1'},
  {id:'PRD-2395',name:'Dried Red Chilli',farmer:'GreenHarvest Ltd',category:'spice',price:2400,qty:280,unit:'kg',status:'approved',submitted:'Sep 28'},
];
export default function AdminProductsPage() {
  const { toast } = useToast();
  const [tab, setTab] = useState('pending');
  const pending = PRODUCTS.filter(p=>p.status==='pending_approval');
  const approved = PRODUCTS.filter(p=>p.status==='approved');
  const filtered = tab==='pending' ? pending : tab==='approved' ? approved : PRODUCTS;
  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">📦 Product Approvals</h1><p className="text-sm text-[rgb(var(--c-muted))]">Review and approve/reject farmer product listings</p></div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Pending Approval" value={pending.length} icon="⏳" color="amber"/>
        <KPICard title="Approved (Live)" value={approved.length} icon="✅" color="green"/>
        <KPICard title="Rejected (Oct)" value="2" icon="❌" color="red"/>
        <KPICard title="Total Listings" value={PRODUCTS.length} icon="📦" color="blue"/>
      </div>
      <Tabs tabs={[{value:'pending',label:`⏳ Pending (${pending.length})`},{value:'approved',label:'✅ Approved'},{value:'all',label:'All'}]} active={tab} onChange={setTab}/>
      <DataCard>
        <DataTable columns={[
          {key:'id',label:'ID',render:v=><code className="text-[9px] font-mono">{v}</code>},
          {key:'name',label:'Product'},
          {key:'farmer',label:'Farmer'},
          {key:'category',label:'Category',render:v=><Badge color="green" size="xs" className="capitalize">{v}</Badge>},
          {key:'price',label:'Price',render:(v,r)=>`₦${v.toLocaleString()}/${r.unit}`},
          {key:'qty',label:'Qty',render:(v,r)=>`${v} ${r.unit}`},
          {key:'submitted',label:'Submitted'},
          {key:'status',label:'Status',render:v=><Badge color={v==='approved'?'green':v==='pending_approval'?'amber':'red'} dot size="xs">{v.replace(/_/g,' ')}</Badge>},
          {key:'id',label:'',sortable:false,render:(_,r)=>r.status==='pending_approval'?(
            <div className="flex gap-1.5">
              <button onClick={()=>toast({type:'success',title:`✅ "${r.name}" approved — now live!`})} className="text-[9px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-bold hover:bg-green-200">Approve</button>
              <button onClick={()=>toast({type:'error',title:`❌ "${r.name}" rejected`})} className="text-[9px] bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-bold hover:bg-red-200">Reject</button>
            </div>
          ):(
            <div className="flex gap-1.5">
              <button onClick={()=>toast({type:'info',title:'Listing featured'})} className="text-[9px] text-purple-600 font-bold hover:underline">Feature</button>
              <button onClick={()=>toast({type:'warning',title:'Listing archived'})} className="text-[9px] text-amber-600 font-bold hover:underline">Archive</button>
            </div>
          )},
        ]} rows={filtered}/>
      </DataCard>
    </div>
  );
}