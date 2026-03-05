import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { StatCard, Badge, Button, DataCard, Tabs, AlertBanner, DataTable, KPICard } from '../../components/ui/index.jsx';
import { useToast } from '../../context/ToastContext.jsx';

const MOCK_PRODUCTS = [
  {id:'P001',name:'Rice FARO 44 (Milled)',category:'grain',grade:'B',qty:60,unit:'50kg bags',price:4800,currency:'₦',status:'approved',views:124,orders:8,created:'Oct 1, 2023',cert:'GlobalG.A.P.'},
  {id:'P002',name:'Dried Red Chilli (Bird's Eye)',category:'spice',grade:'A',qty:280,unit:'kg',price:2400,currency:'₦',status:'approved',views:248,orders:12,created:'Oct 8, 2023',cert:'GlobalG.A.P., NAQS'},
  {id:'P003',name:'Fresh Cabbage (KK Cross F1)',category:'vegetable',grade:'B',qty:2200,unit:'kg',price:310,currency:'₦',status:'approved',views:88,orders:3,created:'Oct 5, 2023',cert:'NAFDAC'},
  {id:'P004',name:'Irish Potato (Nicola)',category:'tuber',grade:'A',qty:0,unit:'kg',price:580,currency:'₦',status:'approved',views:44,orders:0,created:'Sep 28, 2023',cert:'GlobalG.A.P.'},
  {id:'P005',name:'Moringa Leaf Powder (Organic)',category:'other',grade:'export',qty:80,unit:'kg',price:3800,currency:'₦',status:'pending_approval',views:0,orders:0,created:'Oct 15, 2023',cert:'Organic Cert. (applied)'},
];

export default function MyProductsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [tab, setTab] = useState('listings');
  const [showModal, setShowModal] = useState(false);
  const [newProduct, setNewProduct] = useState({ name:'', category:'grain', grade:'standard', pricePerUnit:0, unit:'kg', availableQty:0, description:'' });

  const totalValue = MOCK_PRODUCTS.reduce((s,p) => s + p.price * p.qty, 0);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black">🛒 My Products</h1>
          <p className="text-sm text-[rgb(var(--c-muted))]">{user?.farmerProfile?.farmName || 'My Farm'} — manage your produce listings</p>
        </div>
        <Button onClick={() => setShowModal(true)}>+ New Listing</Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Total Listings" value={MOCK_PRODUCTS.length} icon="📦" color="green" subtitle="4 active, 1 pending"/>
        <KPICard title="Total Orders" value="23" icon="📋" color="teal" trendValue="+5" trend="up" subtitle="This month"/>
        <KPICard title="Inventory Value" value={`₦${(totalValue/1000).toFixed(0)}K`} icon="💰" color="blue" subtitle="Current stock value"/>
        <KPICard title="Avg Rating" value="4.8 ★" icon="⭐" color="amber" subtitle="From 23 buyer reviews"/>
      </div>

      <Tabs tabs={[
        {value:'listings',label:'📦 My Listings'},
        {value:'performance',label:'📊 Performance'},
        {value:'add',label:'+ New Product'},
      ]} active={tab} onChange={setTab} variant="underline"/>

      {tab === 'listings' && (
        <DataCard title="📦 Active Product Listings">
          <DataTable
            columns={[
              {key:'name', label:'Product', render:(v,r) => (
                <div><p className="font-bold text-xs">{v}</p><p className="text-[8px] text-[rgb(var(--c-muted))]">{r.cert}</p></div>
              )},
              {key:'category', label:'Category', render:v=><Badge color="blue" size="xs" className="capitalize">{v}</Badge>},
              {key:'grade', label:'Grade', render:v=><Badge color={v==='A'||v==='export'?'green':'teal'} size="xs">Grade {v}</Badge>},
              {key:'qty', label:'Stock', render:(v,r)=><span className={`font-bold ${v===0?'text-red-500':v<50?'text-amber-500':'text-green-600'}`}>{v} {r.unit}</span>},
              {key:'price', label:'Price', render:(v,r)=><span className="font-bold">₦{v.toLocaleString()}/{r.unit}</span>},
              {key:'views', label:'Views'},
              {key:'orders', label:'Orders'},
              {key:'status', label:'Status', render:v=><Badge color={v==='approved'?'green':v==='pending_approval'?'amber':'red'} dot size="xs">{v.replace('_',' ')}</Badge>},
              {key:'id', label:'', sortable:false, render:(_,r)=>(
                <div className="flex gap-2">
                  <button onClick={()=>toast({type:'success',title:'Product updated'})} className="text-[9px] text-blue-600 font-bold hover:underline">Edit</button>
                  <button onClick={()=>toast({type:'info',title:'Product archived'})} className="text-[9px] text-red-500 font-bold hover:underline">Archive</button>
                </div>
              )},
            ]}
            rows={MOCK_PRODUCTS}
          />
        </DataCard>
      )}

      {tab === 'performance' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <DataCard title="📈 Top Performing Products">
            {MOCK_PRODUCTS.sort((a,b)=>b.orders-a.orders).map(p=>(
              <div key={p.id} className="flex items-center gap-3 py-2.5 border-b border-[rgb(var(--c-border))] last:border-0">
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-xs truncate">{p.name}</p>
                  <p className="text-[9px] text-[rgb(var(--c-muted))]">{p.views} views · {p.orders} orders</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-extrabold text-green-600">₦{(p.price*p.orders*0.1).toLocaleString()}</p>
                  <p className="text-[8px] text-[rgb(var(--c-muted))]">est. revenue</p>
                </div>
              </div>
            ))}
          </DataCard>
          <DataCard title="⚠️ Action Needed">
            <div className="space-y-3">
              {MOCK_PRODUCTS.filter(p=>p.qty===0).map(p=>(
                <div key={p.id} className="p-3 bg-red-50 dark:bg-red-900/10 border border-red-200 rounded-xl">
                  <p className="font-bold text-xs text-red-700">{p.name} — Out of Stock</p>
                  <p className="text-[9px] text-red-500">Update quantity to re-activate listing</p>
                </div>
              ))}
              {MOCK_PRODUCTS.filter(p=>p.status==='pending_approval').map(p=>(
                <div key={p.id} className="p-3 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 rounded-xl">
                  <p className="font-bold text-xs text-amber-700">{p.name} — Pending Admin Approval</p>
                  <p className="text-[9px] text-amber-500">Will go live once approved by Agrifuture admin</p>
                </div>
              ))}
            </div>
          </DataCard>
        </div>
      )}

      {tab === 'add' && (
        <DataCard title="+ Create New Product Listing">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 max-w-2xl">
            {[['Product Name','name','text'],['Price Per Unit (₦)','pricePerUnit','number'],['Available Quantity','availableQty','number'],['Unit (kg, bags, crates)','unit','text']].map(([l,k,t])=>(
              <div key={k}>
                <label className="block text-xs font-semibold text-[rgb(var(--c-muted))] mb-1">{l}</label>
                <input type={t} value={newProduct[k]} onChange={e=>setNewProduct(p=>({...p,[k]:t==='number'?Number(e.target.value):e.target.value}))}
                  className="w-full px-3 py-2.5 rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-green-500/30 text-sm"/>
              </div>
            ))}
            <div>
              <label className="block text-xs font-semibold text-[rgb(var(--c-muted))] mb-1">Category</label>
              <select value={newProduct.category} onChange={e=>setNewProduct(p=>({...p,category:e.target.value}))}
                className="w-full px-3 py-2.5 rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none text-sm">
                {['grain','vegetable','fruit','legume','tuber','spice','livestock','dairy','processed','other'].map(c=><option key={c} value={c} className="capitalize">{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[rgb(var(--c-muted))] mb-1">Grade</label>
              <select value={newProduct.grade} onChange={e=>setNewProduct(p=>({...p,grade:e.target.value}))}
                className="w-full px-3 py-2.5 rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none text-sm">
                {['A','B','C','export','premium','standard','processing'].map(g=><option key={g} value={g}>Grade {g}</option>)}
              </select>
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-semibold text-[rgb(var(--c-muted))] mb-1">Description</label>
              <textarea rows={3} value={newProduct.description} onChange={e=>setNewProduct(p=>({...p,description:e.target.value}))}
                placeholder="Describe your product — quality, certifications, harvest date…"
                className="w-full px-3 py-2.5 rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-green-500/30 text-sm resize-none"/>
            </div>
            <div className="col-span-2">
              <AlertBanner type="info" title="Listing Review" message="New listings are reviewed by the Agrifuture admin team within 24 hours before going live on the marketplace." dismissible/>
            </div>
          </div>
          <Button className="mt-4" onClick={()=>{ toast({type:'success',title:'Product submitted for review!'}); setTab('listings'); }}>Submit for Approval</Button>
        </DataCard>
      )}
    </div>
  );
}
