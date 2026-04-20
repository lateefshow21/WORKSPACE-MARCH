import { useState, useEffect } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { productsApi } from '../../lib/roleApi.js';
import { Badge, Button, DataCard, KPICard, Modal, Tabs } from '../../components/ui/index.jsx';

const STATUS_META = { approved:{color:'green',label:'Approved'}, pending_approval:{color:'amber',label:'Pending'}, rejected:{color:'red',label:'Rejected'}, archived:{color:'gray',label:'Archived'} };
const CAT_ICON = {grain:'🌾',spice:'🌶️',tuber:'🥔',herbs:'🌿',legume:'🫘',vegetable:'🥦',fruit:'🍎',nuts:'🥜',dairy:'🥛',processed:'🥫',other:'📦'};

const DEMO = [
  { _id:'p1', name:'Rice FARO 44 (Milled)', category:'grain', grade:'A', pricePerUnit:4800, unit:'50kg bags', availableQty:120, status:'pending_approval', farmer:{name:'Emeka Agrifuture',email:'farmer@demo.ng',farmerProfile:{farmName:'Agrifuture Farm',rating:4.9,verified:true}}, views:0, createdAt:'2023-10-15T10:00Z', isOrganic:false, location:{state:'Nasarawa'}, description:'Premium milled rice, moisture tested. Grade A cert available.' },
  { _id:'p2', name:'Moringa Powder (Organic)', category:'herbs', grade:'organic', pricePerUnit:3800, unit:'kg', availableQty:60, status:'pending_approval', farmer:{name:'Emeka Agrifuture',email:'farmer@demo.ng',farmerProfile:{farmName:'Agrifuture Farm',rating:4.9,verified:true}}, views:0, createdAt:'2023-10-14T09:00Z', isOrganic:true, location:{state:'Nasarawa'}, description:'Fresh moringa leaf powder, lab tested for heavy metals.' },
  { _id:'p3', name:'Scotch Bonnet Fresh', category:'spice', grade:'A', pricePerUnit:950, unit:'kg', availableQty:180, status:'pending_approval', farmer:{name:'Plateau Veg Farm',email:'veg@plateau.ng',farmerProfile:{farmName:'Plateau Veg Farm',rating:4.7,verified:true}}, views:0, createdAt:'2023-10-13T08:00Z', isOrganic:false, location:{state:'Plateau'}, description:'Fresh scotch bonnet, picked same day.' },
  { _id:'p4', name:'Dried Red Chilli', category:'spice', grade:'premium', pricePerUnit:2400, unit:'kg', availableQty:280, status:'approved', farmer:{name:'Emeka Agrifuture',farmerProfile:{farmName:'Agrifuture Farm',rating:4.9}}, views:142, createdAt:'2023-09-15T08:00Z', isOrganic:true, averageRating:4.6, reviewCount:7 },
  { _id:'p5', name:'Soybean — Bad Quality (REJECTED)', category:'legume', grade:'B', pricePerUnit:1100, unit:'kg', availableQty:200, status:'rejected', farmer:{name:'Test Farm',farmerProfile:{farmName:'Test Farm',rating:3.0}}, views:0, createdAt:'2023-10-12T10:00Z', rejectionReason:'Photos show signs of mold. Moisture content not provided.' },
];

export default function AdminProductsPage() {
  const { toast } = useToast();
  const [products, setProducts] = useState(DEMO);
  const [tab, setTab] = useState('pending_approval');
  const [selected, setSelected] = useState(null);
  const [rejectModal, setRejectModal] = useState(null);
  const [featureModal, setFeatureModal] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [featureForm, setFeatureForm] = useState({days:'30',boost:'15'});
  const [acting, setActing] = useState(false);

  useEffect(() => {
    productsApi.getPending().then(r=>{ if(r.data?.data?.products?.length) setProducts(p=>[...r.data.data.products,...p.filter(x=>x.status!=='pending_approval')]); });
  }, []);

  const approve = async (p) => {
    setActing(true);
    const res = await productsApi.approve(p._id);
    setActing(false);
    if (res.error) return toast.error(res.error);
    toast.success(`✅ ${p.name} approved and live!`);
    setProducts(all=>all.map(x=>x._id===p._id?{...x,status:'approved',isAvailable:true}:x));
    setSelected(null);
  };

  const reject = async () => {
    if (!rejectModal||!rejectReason.trim()) return toast.error('Rejection reason required.');
    setActing(true);
    const res = await productsApi.reject(rejectModal._id, rejectReason);
    setActing(false);
    if (res.error) return toast.error(res.error);
    toast.success('Product rejected with feedback sent to farmer.');
    setProducts(all=>all.map(x=>x._id===rejectModal._id?{...x,status:'rejected',rejectionReason:rejectReason}:x));
    setRejectModal(null); setRejectReason('');
  };

  const feature = async () => {
    if (!featureModal) return;
    setActing(true);
    const res = await productsApi.feature(featureModal._id, { days:Number(featureForm.days), boost:Number(featureForm.boost) });
    setActing(false);
    if (res.error) return toast.error(res.error);
    toast.success(`⭐ ${featureModal.name} featured for ${featureForm.days} days!`);
    setFeatureModal(null);
  };

  const filtered = tab==='all' ? products : products.filter(p=>p.status===tab);
  const counts = { pending_approval:products.filter(p=>p.status==='pending_approval').length, approved:products.filter(p=>p.status==='approved').length, rejected:products.filter(p=>p.status==='rejected').length, all:products.length };

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div><h1 className="text-2xl font-black">📦 Products</h1><p className="text-sm text-[rgb(var(--c-muted))]">Review, approve, reject, and feature marketplace products</p></div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <KPICard title="Pending Approval" value={counts.pending_approval} icon="⏳" color="amber" subtitle="Review needed"/>
        <KPICard title="Live Products" value={counts.approved} icon="✅" color="green"/>
        <KPICard title="Rejected" value={counts.rejected} icon="❌" color="red"/>
        <KPICard title="Total" value={counts.all} icon="📦" color="blue"/>
      </div>

      <div className="flex gap-1.5 flex-wrap">
        {[['pending_approval',`⏳ Pending (${counts.pending_approval})`],['approved',`✅ Live (${counts.approved})`],['rejected','❌ Rejected'],['all','All']].map(([v,l])=>(
          <button key={v} onClick={()=>setTab(v)} className={`px-3 py-1.5 text-xs font-bold rounded-xl transition ${tab===v?'bg-purple-600 text-white':'border border-[rgb(var(--c-border))] hover:bg-[rgb(var(--c-bg))]'}`}>{l}</button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map(p=>(
          <div key={p._id} className={`bg-[rgb(var(--c-surface))] rounded-2xl border-2 p-4 hover:shadow-md transition ${p.status==='pending_approval'?'border-amber-200 dark:border-amber-900/40':'border-[rgb(var(--c-border))]'}`}>
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-xl bg-[rgb(var(--c-bg))] flex items-center justify-center text-2xl shrink-0">{CAT_ICON[p.category]||'📦'}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-0.5">
                  <p className="font-extrabold">{p.name}</p>
                  <Badge color={STATUS_META[p.status]?.color||'gray'} dot size="xs">{STATUS_META[p.status]?.label}</Badge>
                  <Badge color="gray" size="xs" className="capitalize">{p.category}</Badge>
                  <Badge color="blue" size="xs">Grade {p.grade}</Badge>
                  {p.isOrganic&&<Badge color="lime" size="xs">🌿 Organic</Badge>}
                </div>
                <div className="flex gap-3 text-[10px] text-[rgb(var(--c-muted))] flex-wrap">
                  <span>👨‍🌾 {p.farmer?.farmerProfile?.farmName||p.farmer?.name} {p.farmer?.farmerProfile?.verified&&'✅'}</span>
                  <span>₦{Number(p.pricePerUnit).toLocaleString()}/{p.unit}</span>
                  <span>Stock: {p.availableQty}</span>
                  <span>{p.location?.state}</span>
                  {p.views>0&&<span>👁️ {p.views} views</span>}
                  <span>Submitted: {new Date(p.createdAt).toLocaleDateString()}</span>
                </div>
                {p.description&&<p className="text-[10px] text-[rgb(var(--c-muted))] mt-1 italic">{p.description.slice(0,100)}{p.description.length>100?'…':''}</p>}
                {p.rejectionReason&&<p className="text-[10px] text-red-500 mt-1">❌ {p.rejectionReason}</p>}
              </div>
              <div className="flex flex-col gap-1.5 shrink-0">
                {p.status==='pending_approval'&&(
                  <>
                    <button onClick={()=>approve(p)} disabled={acting} className="px-3 py-1.5 text-[10px] font-bold bg-green-600 text-white rounded-xl hover:bg-green-700 disabled:opacity-60">✅ Approve</button>
                    <button onClick={()=>{setRejectModal(p);setRejectReason('');}} className="px-3 py-1.5 text-[10px] font-bold bg-red-50 text-red-600 hover:bg-red-100 dark:bg-red-900/20 rounded-xl">❌ Reject</button>
                  </>
                )}
                {p.status==='approved'&&(
                  <button onClick={()=>{setFeatureModal(p);setFeatureForm({days:'30',boost:'15'});}} className="px-3 py-1.5 text-[10px] font-bold bg-amber-50 text-amber-700 hover:bg-amber-100 dark:bg-amber-900/20 rounded-xl">⭐ Feature</button>
                )}
                <button onClick={()=>setSelected(p)} className="px-3 py-1.5 text-[10px] font-bold border border-[rgb(var(--c-border))] rounded-xl hover:bg-[rgb(var(--c-bg))]">View</button>
              </div>
            </div>
          </div>
        ))}
        {filtered.length===0&&<div className="text-center py-12 text-[rgb(var(--c-muted))]"><p className="text-4xl mb-3">📦</p><p>No {tab.replace(/_/g,' ')} products.</p></div>}
      </div>

      {/* Product Detail */}
      <Modal isOpen={!!selected} onClose={()=>setSelected(null)} title={selected?.name||''} size="lg">
        {selected&&(
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {[['Farmer',selected.farmer?.name],['Farm',selected.farmer?.farmerProfile?.farmName],['Farm Rating',`${selected.farmer?.farmerProfile?.rating}★`],['Category',selected.category],['Grade',selected.grade],['Price',`₦${Number(selected.pricePerUnit).toLocaleString()}/${selected.unit}`],['Stock',`${selected.availableQty} ${selected.unit}`],['Location',selected.location?.state],['Submitted',new Date(selected.createdAt).toLocaleDateString()],['Organic',selected.isOrganic?'Yes':'No']].map(([k,v])=>(
                <div key={k} className="bg-[rgb(var(--c-bg))] rounded-xl p-2.5 capitalize"><p className="text-[9px] text-[rgb(var(--c-muted))] uppercase mb-0.5">{k}</p><p className="font-bold">{v||'—'}</p></div>
              ))}
            </div>
            {selected.description&&<div className="bg-[rgb(var(--c-bg))] rounded-xl p-3"><p className="text-[9px] text-[rgb(var(--c-muted))] uppercase mb-1">Description</p><p className="text-sm">{selected.description}</p></div>}
            {selected.status==='pending_approval'&&(
              <div className="flex gap-3">
                <Button onClick={()=>{setSelected(null);approve(selected);}} loading={acting} fullWidth>✅ Approve</Button>
                <Button variant="danger" onClick={()=>{setSelected(null);setRejectModal(selected);setRejectReason('');}} fullWidth>❌ Reject</Button>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Reject Modal */}
      <Modal isOpen={!!rejectModal} onClose={()=>setRejectModal(null)} title={`Reject: ${rejectModal?.name}`} size="md"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setRejectModal(null)}>Cancel</Button><Button variant="danger" onClick={reject} loading={acting}>❌ Reject & Send Feedback</Button></div>}>
        <div className="space-y-3">
          <p className="text-sm text-[rgb(var(--c-muted))]">This message will be shown to the farmer so they can fix and resubmit.</p>
          <div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">Rejection Reason *</label>
          <textarea value={rejectReason} onChange={e=>setRejectReason(e.target.value)} rows={4} placeholder="e.g. Photos are too dark — resubmit with clear daylight photos. Moisture certificate required." className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none resize-none"/></div>
        </div>
      </Modal>

      {/* Feature Modal */}
      <Modal isOpen={!!featureModal} onClose={()=>setFeatureModal(null)} title={`⭐ Feature: ${featureModal?.name}`} size="sm"
        footer={<div className="flex gap-3 justify-end"><Button variant="secondary" onClick={()=>setFeatureModal(null)}>Cancel</Button><Button onClick={feature} loading={acting}>⭐ Apply Feature</Button></div>}>
        <div className="space-y-3">
          {[['days','Feature Duration (Days)'],['boost','Search Boost Score']].map(([k,l])=>(
            <div key={k}><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">{l}</label>
            <input type="number" value={featureForm[k]} onChange={e=>setFeatureForm(f=>({...f,[k]:e.target.value}))} className="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none"/></div>
          ))}
        </div>
      </Modal>
    </div>
  );
}
