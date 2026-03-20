import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { productsApi } from '../../lib/roleApi.js';
import { Badge, Button, DataCard, KPICard, Modal, ConfirmDialog, Tabs } from '../../components/ui/index.jsx';

const CATS = ['grain','vegetable','fruit','legume','tuber','spice','livestock','dairy','processed','herbs','nuts','oilseed','root','other'];
const GRADES = ['A','B','C','export','premium','standard','processing','organic'];
const UNITS = ['kg','tonne','bag (50kg)','bag (25kg)','crate','bunch','piece','litre'];
const STATUS_COLOR = { approved:'green', pending_approval:'amber', rejected:'red', archived:'gray', suspended:'red' };

const DEMO = [
  { _id:'p1', name:'Rice FARO 44 (Milled)', category:'grain', grade:'A', pricePerUnit:4800, unit:'50kg bags', availableQty:120, status:'approved', views:284, totalOrders:18, averageRating:4.8, reviewCount:14, isOrganic:false, location:{state:'Nasarawa'}, harvestDate:'2023-09-01', coverImage:'' },
  { _id:'p2', name:'Dried Red Chilli (Cayenne)', category:'spice', grade:'premium', pricePerUnit:2400, unit:'kg', availableQty:280, status:'approved', views:142, totalOrders:9, averageRating:4.6, reviewCount:7, isOrganic:true, location:{state:'Nasarawa'}, harvestDate:'2023-09-15', coverImage:'' },
  { _id:'p3', name:'Moringa Powder (Organic)', category:'herbs', grade:'organic', pricePerUnit:3800, unit:'kg', availableQty:60, status:'pending_approval', views:0, totalOrders:0, averageRating:0, reviewCount:0, isOrganic:true, location:{state:'Nasarawa'}, harvestDate:'2023-10-01', coverImage:'' },
  { _id:'p4', name:'Irish Potato Grade B', category:'tuber', grade:'B', pricePerUnit:680, unit:'kg', availableQty:0, status:'approved', views:89, totalOrders:5, averageRating:4.2, reviewCount:3, isOrganic:false, location:{state:'Plateau'}, harvestDate:'2023-08-20', coverImage:'' },
];

const EMPTY_FORM = { name:'', category:'grain', grade:'standard', pricePerUnit:'', unit:'kg', availableQty:'', minimumOrder:'1', description:'', isOrganic:false, location:{state:'', city:''}, harvestDate:'', moistureContent:'', storageTemp:'ambient', packagingType:'', certifications:'' };

export default function MyProductsPage() {
  const { toast } = useToast();
  const [products, setProducts] = useState(DEMO);
  const [stats, setStats] = useState({ total:4, approved:3, pending:1, archived:0 });
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState('all');
  const [addOpen, setAddOpen] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [deleteProduct, setDeleteProduct] = useState(null);
  const [viewProduct, setViewProduct] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const [pRes, sRes] = await Promise.all([productsApi.getMine(), productsApi.getStats()]);
      if (pRes.data?.data?.products?.length) setProducts(pRes.data.data.products);
      if (sRes.data?.data) setStats(sRes.data.data);
      setLoading(false);
    })();
  }, []);

  const filtered = tab === 'all' ? products : products.filter(p => tab === 'low_stock' ? p.availableQty < 20 : p.status === tab);

  const openEdit = (p) => { setEditProduct(p); setForm({ ...EMPTY_FORM, ...p, pricePerUnit: p.pricePerUnit, availableQty: p.availableQty, minimumOrder: p.minimumOrder || 1, certifications: (p.certifications||[]).join(', '), location: p.location || { state:'', city:'' } }); };

  const handleSave = async () => {
    if (!form.name || !form.pricePerUnit || !form.availableQty) return toast.error('Fill in name, price, and quantity.');
    setSaving(true);
    const payload = { ...form, pricePerUnit: Number(form.pricePerUnit), availableQty: Number(form.availableQty), minimumOrder: Number(form.minimumOrder || 1), certifications: form.certifications ? form.certifications.split(',').map(s=>s.trim()) : [] };
    const res = editProduct ? await productsApi.update(editProduct._id, payload) : await productsApi.create(payload);
    setSaving(false);
    if (res.error) return toast.error(res.error);
    toast.success(editProduct ? 'Product updated — pending re-approval.' : 'Product submitted for approval!');
    const updated = res.data?.data?.product;
    if (updated) {
      setProducts(p => editProduct ? p.map(x => x._id === updated._id ? updated : x) : [updated, ...p]);
    }
    setAddOpen(false); setEditProduct(null); setForm(EMPTY_FORM);
  };

  const handleDelete = async () => {
    if (!deleteProduct) return;
    const res = await productsApi.archive(deleteProduct._id);
    if (res.error) return toast.error(res.error);
    toast.success('Product archived.');
    setProducts(p => p.map(x => x._id === deleteProduct._id ? { ...x, status:'archived' } : x));
    setDeleteProduct(null);
  };

  const F = ({ label, name, type='text', children, required }) => (
    <div>
      <label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">{label}{required&&<span className="text-red-500 ml-0.5">*</span>}</label>
      {children || <input type={type} value={form[name]||''} onChange={e=>setForm(f=>({...f,[name]:type==='number'?Number(e.target.value):e.target.value}))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-green-500/30" />}
    </div>
  );

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black tracking-tight">🌾 My Products</h1>
          <p className="text-sm text-[rgb(var(--c-muted))]">Manage your marketplace listings — all products need admin approval</p>
        </div>
        <Button onClick={() => { setForm(EMPTY_FORM); setEditProduct(null); setAddOpen(true); }} icon="➕">Add Product</Button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Total Listings" value={stats.total||products.length} icon="📦" color="green" subtitle="All products"/>
        <KPICard title="Live & Approved" value={stats.approved||products.filter(p=>p.status==='approved').length} icon="✅" color="teal" trendValue="+2" trend="up"/>
        <KPICard title="Awaiting Approval" value={stats.pending||products.filter(p=>p.status==='pending_approval').length} icon="⏳" color="amber"/>
        <KPICard title="Low Stock" value={products.filter(p=>p.availableQty<20&&p.status==='approved').length} icon="⚠️" color="red" subtitle="<20 units"/>
      </div>

      {/* Tabs */}
      <Tabs tabs={[
        {value:'all',label:'All'},
        {value:'approved',label:'✅ Live'},
        {value:'pending_approval',label:'⏳ Pending'},
        {value:'low_stock',label:'⚠️ Low Stock'},
        {value:'archived',label:'🗄️ Archived'},
      ]} active={tab} onChange={setTab}/>

      {/* Product grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map(p => (
          <div key={p._id} className="group relative bg-[rgb(var(--c-surface))] rounded-2xl border border-[rgb(var(--c-border))] hover:border-green-200 hover:shadow-lg transition-all duration-200 overflow-hidden">
            {/* Cover */}
            <div className="h-32 bg-gradient-to-br from-green-50 to-emerald-100 dark:from-green-900/20 dark:to-emerald-900/20 flex items-center justify-center relative">
              {p.coverImage ? <img src={p.coverImage} alt={p.name} className="h-full w-full object-cover"/> : <span className="text-5xl opacity-40">{p.category==='grain'?'🌾':p.category==='spice'?'🌶️':p.category==='tuber'?'🥔':p.category==='herbs'?'🌿':'🥦'}</span>}
              <div className="absolute top-2 right-2 flex gap-1">
                <Badge color={STATUS_COLOR[p.status]||'gray'} size="xs" dot>{p.status.replace(/_/g,' ')}</Badge>
                {p.isOrganic && <Badge color="lime" size="xs">🌿 Organic</Badge>}
              </div>
              {p.availableQty < 20 && p.availableQty > 0 && <div className="absolute bottom-2 left-2"><Badge color="amber" size="xs">⚠️ Low Stock</Badge></div>}
              {p.availableQty === 0 && <div className="absolute bottom-2 left-2"><Badge color="red" size="xs">Out of Stock</Badge></div>}
            </div>

            <div className="p-4">
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1 min-w-0">
                  <h3 className="font-extrabold text-sm leading-tight truncate">{p.name}</h3>
                  <p className="text-[10px] text-[rgb(var(--c-muted))] capitalize">{p.category} · Grade {p.grade} · {p.location?.state}</p>
                </div>
                <span className="text-lg font-extrabold text-green-600 ml-2 shrink-0">₦{Number(p.pricePerUnit).toLocaleString()}<span className="text-[9px] font-normal text-[rgb(var(--c-muted))]">/{p.unit}</span></span>
              </div>

              {/* Stats row */}
              <div className="grid grid-cols-4 gap-1 mb-3">
                {[['📦 Stock',`${p.availableQty} ${p.unit}`],['👁️ Views',p.views||0],['📋 Orders',p.totalOrders||0],['⭐ Rating',p.averageRating>0?`${p.averageRating} (${p.reviewCount})`:'—']].map(([k,v])=>(
                  <div key={k} className="bg-[rgb(var(--c-bg))] rounded-lg p-1.5 text-center">
                    <p className="text-[8px] text-[rgb(var(--c-muted))]">{k}</p>
                    <p className="text-[10px] font-bold">{v}</p>
                  </div>
                ))}
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <button onClick={()=>setViewProduct(p)} className="flex-1 py-2 text-[10px] font-bold rounded-xl border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))] transition">View Details</button>
                <button onClick={()=>openEdit(p)} className="flex-1 py-2 text-[10px] font-bold rounded-xl bg-green-50 text-green-700 hover:bg-green-100 dark:bg-green-900/20 dark:text-green-400 transition">Edit</button>
                {p.status !== 'archived' && <button onClick={()=>setDeleteProduct(p)} className="py-2 px-3 text-[10px] font-bold rounded-xl bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/20 transition">Archive</button>}
              </div>
            </div>
          </div>
        ))}

        {/* Add product card */}
        <button onClick={()=>{setForm(EMPTY_FORM);setEditProduct(null);setAddOpen(true);}} className="border-2 border-dashed border-[rgb(var(--c-border))] rounded-2xl flex flex-col items-center justify-center gap-3 p-8 hover:border-green-300 hover:bg-green-50/30 dark:hover:bg-green-900/10 transition group min-h-[280px]">
          <div className="w-14 h-14 rounded-2xl bg-green-100 dark:bg-green-900/20 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">➕</div>
          <div className="text-center"><p className="font-bold text-sm">Add New Product</p><p className="text-[10px] text-[rgb(var(--c-muted))]">Submit for admin approval</p></div>
        </button>
      </div>

      {/* ── Add/Edit Modal ── */}
      <Modal isOpen={addOpen || !!editProduct} onClose={()=>{setAddOpen(false);setEditProduct(null);}} title={editProduct?`Edit: ${editProduct.name}`:'Add New Product'} size="xl"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>{setAddOpen(false);setEditProduct(null);}}>Cancel</Button><Button onClick={handleSave} loading={saving}>{editProduct?'Save Changes':'Submit for Approval'}</Button></div>}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2"><F label="Product Name" name="name" required/></div>
          <F label="Category" name="category">
            <select value={form.category} onChange={e=>setForm(f=>({...f,category:e.target.value}))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-green-500/30">
              {CATS.map(c=><option key={c} value={c} className="capitalize">{c}</option>)}
            </select>
          </F>
          <F label="Grade" name="grade">
            <select value={form.grade} onChange={e=>setForm(f=>({...f,grade:e.target.value}))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-green-500/30">
              {GRADES.map(g=><option key={g} value={g} className="capitalize">{g}</option>)}
            </select>
          </F>
          <F label="Price per Unit (₦)" name="pricePerUnit" type="number" required/>
          <F label="Unit" name="unit">
            <select value={form.unit} onChange={e=>setForm(f=>({...f,unit:e.target.value}))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-green-500/30">
              {UNITS.map(u=><option key={u}>{u}</option>)}
            </select>
          </F>
          <F label="Available Quantity" name="availableQty" type="number" required/>
          <F label="Minimum Order" name="minimumOrder" type="number"/>
          <F label="Harvest Date" name="harvestDate" type="date"/>
          <F label="Moisture Content (%)" name="moistureContent" type="number"/>
          <F label="State" name="">
            <input value={form.location?.state||''} onChange={e=>setForm(f=>({...f,location:{...f.location,state:e.target.value}}))} placeholder="e.g. Nasarawa" className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-green-500/30"/>
          </F>
          <F label="Certifications (comma-separated)" name="certifications"/>
          <div className="md:col-span-2"><F label="Description" name="description"><textarea value={form.description||''} onChange={e=>setForm(f=>({...f,description:e.target.value}))} rows={3} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-green-500/30 resize-none"/></F></div>
          <div className="flex items-center gap-3">
            <button onClick={()=>setForm(f=>({...f,isOrganic:!f.isOrganic}))} className={`w-10 h-5 rounded-full transition-colors ${form.isOrganic?'bg-green-500':'bg-gray-200 dark:bg-gray-700'} relative`}><span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${form.isOrganic?'left-5':'left-0.5'}`}/></button>
            <span className="text-sm font-medium">Certified Organic</span>
          </div>
        </div>
      </Modal>

      {/* ── View Details Modal ── */}
      <Modal isOpen={!!viewProduct} onClose={()=>setViewProduct(null)} title={viewProduct?.name||''} size="lg">
        {viewProduct && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {[['Category',viewProduct.category],['Grade',viewProduct.grade],['Price',`₦${Number(viewProduct.pricePerUnit).toLocaleString()}/${viewProduct.unit}`],['Stock',`${viewProduct.availableQty} ${viewProduct.unit}`],['Views',viewProduct.views||0],['Total Orders',viewProduct.totalOrders||0],['Avg Rating',viewProduct.averageRating>0?`${viewProduct.averageRating} ★ (${viewProduct.reviewCount} reviews)`:'No reviews yet'],['State',viewProduct.location?.state||'—']].map(([k,v])=>(
                <div key={k} className="bg-[rgb(var(--c-bg))] rounded-xl p-3">
                  <p className="text-[9px] text-[rgb(var(--c-muted))] uppercase tracking-wider mb-0.5">{k}</p>
                  <p className="font-bold text-sm capitalize">{v}</p>
                </div>
              ))}
            </div>
            {viewProduct.description && <div className="bg-[rgb(var(--c-bg))] rounded-xl p-3"><p className="text-[9px] text-[rgb(var(--c-muted))] mb-1">DESCRIPTION</p><p className="text-sm">{viewProduct.description}</p></div>}
            <div className="flex gap-3">
              <Button onClick={()=>{setViewProduct(null);openEdit(viewProduct);}} variant="secondary" fullWidth>Edit Product</Button>
              <Badge color={STATUS_COLOR[viewProduct.status]||'gray'} size="sm" dot className="self-center">{viewProduct.status.replace(/_/g,' ')}</Badge>
            </div>
          </div>
        )}
      </Modal>

      {/* ── Delete Confirm ── */}
      <ConfirmDialog isOpen={!!deleteProduct} onClose={()=>setDeleteProduct(null)} onConfirm={handleDelete} title="Archive Product?" message={`"${deleteProduct?.name}" will be hidden from the marketplace. You can reactivate it later.`} confirmLabel="Archive" variant="danger"/>
    </div>
  );
}
