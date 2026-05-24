import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, KPICard, Modal, Tabs } from '../../components/ui/index.jsx';
import { v20Api } from '../../lib/roleApi.js';

const CAT_ICONS={grain:'🌾',spice:'🌶️',vegetable:'🥦',herbs:'🌿',legume:'🫘',fruit:'🍎',tuber:'🍠'};
const STATUS_META={active:{color:'green',label:'Active'},draft:{color:'gray',label:'Draft'},paused:{color:'amber',label:'Paused'},sold_out:{color:'red',label:'Sold Out'}};
const DEMO=[
  {_id:'pr1',name:'Rice FARO 44',category:'grain',price:4800,quantityKg:8500,description:'Premium FARO 44 paddy rice, certified organic.',status:'active',views:248,enquiries:14,orders:28,totalRevenue:5760000,certifications:['Organic','Grade A'],bulkTiers:[{minKg:500,discount:5},{minKg:1000,discount:8}],negotiable:true,maxDiscount:12,harvestDate:'2024-10-15',gradeNotes:'Moisture < 14%, impurities < 2%'},
  {_id:'pr2',name:'Dried Red Chilli',category:'spice',price:2400,quantityKg:1200,description:'Sun-dried Tatashe chillies, export quality.',status:'active',views:182,enquiries:8,orders:14,totalRevenue:1680000,certifications:['Export Grade'],bulkTiers:[{minKg:200,discount:6}],negotiable:true,maxDiscount:10,harvestDate:'2024-10-10',gradeNotes:'Uniform colour, max 3% defects'},
  {_id:'pr3',name:'Moringa Leaf (Dried)',category:'herbs',price:1200,quantityKg:480,description:'Fresh-dried moringa oleifera leaves, nutrient-rich.',status:'active',views:94,enquiries:5,orders:8,totalRevenue:480000,certifications:['Organic'],bulkTiers:[],negotiable:false,maxDiscount:0,harvestDate:'2024-09-30',gradeNotes:'Fine powder or leaf form available'},
  {_id:'pr4',name:'Irish Potato (Nicola)',category:'vegetable',price:750,quantityKg:3600,description:'Nicola variety from Plateau, fresh harvest.',status:'draft',views:12,enquiries:2,orders:0,totalRevenue:0,certifications:['GAP'],bulkTiers:[{minKg:1000,discount:4}],negotiable:true,maxDiscount:8,harvestDate:'2024-10-25',gradeNotes:'Medium-large size, uniform shape'},
];

export default function MyProductsPage() {
  const {toast}=useToast();
  const [products,setProducts]=useState(DEMO);
  const [tab,setTab]=useState('all');
  const [addModal,setAddModal]=useState(false);
  const [editModal,setEditModal]=useState(null);
  const [pricingModal,setPricingModal]=useState(null);
  const [form,setForm]=useState({name:'',category:'grain',price:'',quantityKg:'',description:'',harvestDate:'',gradeNotes:'',certifications:'',negotiable:false,maxDiscount:'10'});
  const [pricingForm,setPricingForm]=useState({tiers:[],negotiable:false,maxDiscount:'10'});
  const [saving,setSaving]=useState(false);

  useEffect(()=>{ /* fetch from v20Api.productList if exists */ },[]);

  const save=async()=>{
    if(!form.name||!form.price||!form.quantityKg) return toast.error('Name, price and quantity required.');
    setSaving(true);
    const payload={...form,price:Number(form.price),quantityKg:Number(form.quantityKg),certifications:form.certifications.split(',').map(s=>s.trim()).filter(Boolean),status:editModal?editModal.status:'draft'};
    if(editModal){ setProducts(p=>p.map(x=>x._id===editModal._id?{...x,...payload}:x)); toast.success('Product updated!'); setEditModal(null); }
    else{ setProducts(p=>[{_id:`pr${Date.now()}`,...payload,views:0,enquiries:0,orders:0,totalRevenue:0,bulkTiers:[]},...p]); toast.success('Product created!'); setAddModal(false); }
    setForm({name:'',category:'grain',price:'',quantityKg:'',description:'',harvestDate:'',gradeNotes:'',certifications:'',negotiable:false,maxDiscount:'10'}); setSaving(false);
  };
  const toggleStatus=(id,status)=>{ setProducts(p=>p.map(x=>x._id===id?{...x,status}:x)); toast.success(`Status → ${status}`); };
  const deleteProduct=(id)=>{ setProducts(p=>p.filter(x=>x._id!==id)); toast.success('Product deleted.'); };
  const savePricing=()=>{ setProducts(p=>p.map(x=>x._id===pricingModal._id?{...x,...pricingForm}:x)); toast.success('Pricing updated!'); setPricingModal(null); };

  const displayed=tab==='all'?products:products.filter(p=>p.status===tab);
  const inp="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-green-500/30 transition";
  const F=({label,children})=>(<div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">{label}</label>{children}</div>);
  const FormBody=({f,setF})=>(
    <div className="grid grid-cols-2 gap-3">
      <div className="col-span-2"><F label="Product Name *"><input className={inp} value={f.name} onChange={e=>setF(x=>({...x,name:e.target.value}))} placeholder="e.g. Rice FARO 44"/></F></div>
      <F label="Category *"><select className={inp} value={f.category} onChange={e=>setF(x=>({...x,category:e.target.value}))}>{Object.keys(CAT_ICONS).map(k=><option key={k} value={k}>{CAT_ICONS[k]} {k}</option>)}</select></F>
      <F label="Price per kg (₦) *"><input className={inp} type="number" value={f.price} onChange={e=>setF(x=>({...x,price:e.target.value}))} placeholder="4800"/></F>
      <F label="Available Quantity (kg) *"><input className={inp} type="number" value={f.quantityKg} onChange={e=>setF(x=>({...x,quantityKg:e.target.value}))} placeholder="8500"/></F>
      <F label="Harvest Date"><input className={inp} type="date" value={f.harvestDate} onChange={e=>setF(x=>({...x,harvestDate:e.target.value}))}/></F>
      <div className="col-span-2"><F label="Description"><textarea className={inp} rows={3} value={f.description} onChange={e=>setF(x=>({...x,description:e.target.value}))} placeholder="Describe your product quality, grade, variety…"/></F></div>
      <div className="col-span-2"><F label="Grade Notes"><input className={inp} value={f.gradeNotes} onChange={e=>setF(x=>({...x,gradeNotes:e.target.value}))} placeholder="Moisture < 14%, uniform grain size…"/></F></div>
      <div className="col-span-2"><F label="Certifications (comma separated)"><input className={inp} value={f.certifications} onChange={e=>setF(x=>({...x,certifications:e.target.value}))} placeholder="Organic, Grade A, Export Grade"/></F></div>
      <div className="col-span-2 flex items-center gap-3">
        <label className="flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" checked={f.negotiable} onChange={e=>setF(x=>({...x,negotiable:e.target.checked}))} className="accent-green-500"/> Price is negotiable</label>
        {f.negotiable&&<div className="flex-1"><F label="Max Discount (%)"><input className={inp} type="number" value={f.maxDiscount} onChange={e=>setF(x=>({...x,maxDiscount:e.target.value}))} placeholder="10"/></F></div>}
      </div>
    </div>
  );

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-black">🌾 My Products</h1><p className="text-sm text-[rgb(var(--c-muted))]">Manage listings · Bulk pricing · Analytics — v20 Ultimate</p></div>
        <Button size="sm" onClick={()=>{setForm({name:'',category:'grain',price:'',quantityKg:'',description:'',harvestDate:'',gradeNotes:'',certifications:'',negotiable:false,maxDiscount:'10'});setAddModal(true);}}>➕ Add Product</Button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Active Listings" value={products.filter(p=>p.status==='active').length} icon="✅" color="green"/>
        <KPICard title="Total Revenue"   value={`₦${(products.reduce((s,p)=>s+p.totalRevenue,0)/1000000).toFixed(1)}M`} icon="💰" color="blue"/>
        <KPICard title="Total Enquiries" value={products.reduce((s,p)=>s+p.enquiries,0)} icon="💬" color="purple"/>
        <KPICard title="Total Orders"    value={products.reduce((s,p)=>s+p.orders,0)} icon="📋" color="amber"/>
      </div>

      <Tabs tabs={[{value:'all',label:'All'},{value:'active',label:'Active'},{value:'draft',label:'Draft'},{value:'paused',label:'Paused'}]} active={tab} onChange={setTab}/>

      <div className="space-y-3">
        {displayed.map(p=>{
          const sm=STATUS_META[p.status]||{color:'gray',label:p.status};
          return (
            <div key={p._id} className="p-4 rounded-2xl border border-[rgb(var(--c-border))] hover:shadow-sm transition">
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className="w-12 h-12 bg-gradient-to-br from-green-100 to-emerald-50 dark:from-green-900/30 dark:to-emerald-900/20 rounded-xl flex items-center justify-center text-2xl shrink-0">{CAT_ICONS[p.category]||'🌾'}</div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                      <span className="font-bold">{p.name}</span>
                      <Badge color={sm.color} size="xs">{sm.label}</Badge>
                      {p.negotiable&&<Badge color="amber" size="xs">Negotiable</Badge>}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-[rgb(var(--c-muted))]">
                      <span>₦{p.price.toLocaleString()}/kg</span><span>·</span><span>{(p.quantityKg/1000).toFixed(1)}t avail.</span><span>·</span><span>{p.certifications?.join(', ')||'No certs'}</span>
                    </div>
                    <p className="text-xs text-[rgb(var(--c-muted))] mt-1 line-clamp-1">{p.description}</p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <p className="font-black text-green-600">₦{(p.totalRevenue/1000).toFixed(0)}K</p>
                  <p className="text-[10px] text-[rgb(var(--c-muted))]">{p.orders} orders · {p.views} views</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center mt-3 mb-3">
                <div className="p-1.5 bg-[rgb(var(--c-bg))] rounded-xl"><p className="text-sm font-bold">{p.enquiries}</p><p className="text-[9px] text-[rgb(var(--c-muted))]">Enquiries</p></div>
                <div className="p-1.5 bg-[rgb(var(--c-bg))] rounded-xl"><p className="text-sm font-bold">{p.orders}</p><p className="text-[9px] text-[rgb(var(--c-muted))]">Orders</p></div>
                <div className="p-1.5 bg-[rgb(var(--c-bg))] rounded-xl"><p className="text-sm font-bold">{p.bulkTiers?.length||0}</p><p className="text-[9px] text-[rgb(var(--c-muted))]">Bulk Tiers</p></div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" size="xs" onClick={()=>{setEditModal(p);setForm({name:p.name,category:p.category,price:String(p.price),quantityKg:String(p.quantityKg),description:p.description,harvestDate:p.harvestDate||'',gradeNotes:p.gradeNotes||'',certifications:(p.certifications||[]).join(', '),negotiable:p.negotiable||false,maxDiscount:String(p.maxDiscount||10)});}}>✏️ Edit</Button>
                <Button variant="secondary" size="xs" onClick={()=>{setPricingModal(p);setPricingForm({tiers:p.bulkTiers||[],negotiable:p.negotiable||false,maxDiscount:String(p.maxDiscount||10)});}}>💰 Pricing</Button>
                {p.status==='draft'&&<Button size="xs" onClick={()=>toggleStatus(p._id,'active')}>🚀 Publish</Button>}
                {p.status==='active'&&<Button variant="secondary" size="xs" onClick={()=>toggleStatus(p._id,'paused')}>⏸️ Pause</Button>}
                {p.status==='paused'&&<Button size="xs" onClick={()=>toggleStatus(p._id,'active')}>▶️ Reactivate</Button>}
                <Button variant="danger" size="xs" onClick={()=>deleteProduct(p._id)}>🗑 Delete</Button>
              </div>
            </div>
          );
        })}
        {displayed.length===0&&<div className="text-center py-12 text-[rgb(var(--c-muted))]"><div className="text-4xl mb-2">🌾</div><p>No products in this category.</p></div>}
      </div>

      {/* Add/Edit Modal */}
      <Modal isOpen={addModal||!!editModal} onClose={()=>{setAddModal(false);setEditModal(null);}} title={editModal?`✏️ Edit — ${editModal.name}`:'➕ New Product Listing'} size="lg">
        <FormBody f={form} setF={setForm}/>
        <div className="flex gap-2 justify-end mt-4"><Button variant="secondary" size="sm" onClick={()=>{setAddModal(false);setEditModal(null);}}>Cancel</Button><Button size="sm" loading={saving} onClick={save}>{editModal?'💾 Save Changes':'🚀 Create Listing'}</Button></div>
      </Modal>

      {/* Bulk Pricing Modal */}
      <Modal isOpen={!!pricingModal} onClose={()=>setPricingModal(null)} title={`💰 Bulk Pricing — ${pricingModal?.name}`} size="sm">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" checked={pricingForm.negotiable} onChange={e=>setPricingForm(f=>({...f,negotiable:e.target.checked}))} className="accent-amber-500"/> Allow price negotiation</label>
            {pricingForm.negotiable&&<input className={`${inp} w-28`} type="number" value={pricingForm.maxDiscount} onChange={e=>setPricingForm(f=>({...f,maxDiscount:e.target.value}))} placeholder="Max %" />}
          </div>
          <div>
            <div className="flex items-center justify-between mb-2"><p className="text-sm font-bold">Bulk Discount Tiers</p><button onClick={()=>setPricingForm(f=>({...f,tiers:[...f.tiers,{minKg:1000,discount:5}]}))} className="text-xs text-green-600 font-bold">+ Add Tier</button></div>
            {pricingForm.tiers.map((t,i)=>(
              <div key={i} className="flex items-center gap-2 mb-2">
                <input className={inp} type="number" value={t.minKg} onChange={e=>setPricingForm(f=>({...f,tiers:f.tiers.map((x,j)=>j===i?{...x,minKg:Number(e.target.value)}:x)}))} placeholder="Min kg"/>
                <input className={inp} type="number" value={t.discount} onChange={e=>setPricingForm(f=>({...f,tiers:f.tiers.map((x,j)=>j===i?{...x,discount:Number(e.target.value)}:x)}))} placeholder="% off"/>
                <button onClick={()=>setPricingForm(f=>({...f,tiers:f.tiers.filter((_,j)=>j!==i)}))} className="text-red-500 hover:text-red-700 text-sm shrink-0">✕</button>
              </div>
            ))}
            {pricingForm.tiers.length===0&&<p className="text-xs text-[rgb(var(--c-muted))]">No bulk tiers set. Add a tier to offer volume discounts.</p>}
          </div>
          <div className="flex gap-2 justify-end"><Button variant="secondary" size="sm" onClick={()=>setPricingModal(null)}>Cancel</Button><Button size="sm" onClick={savePricing}>💾 Save Pricing</Button></div>
        </div>
      </Modal>
    </div>
  );
}
