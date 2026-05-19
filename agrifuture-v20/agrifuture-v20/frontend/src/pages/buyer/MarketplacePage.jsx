import { useState, useEffect, useCallback } from 'react';
import { useToast } from '../../context/ToastContext.jsx';
import { Badge, Button, DataCard, Modal } from '../../components/ui/index.jsx';
import { v20Api } from '../../lib/roleApi.js';

const DEMO=[
  {_id:'p1',name:'Rice FARO 44',category:'grain',   price:4800,quantityKg:8500,description:'Premium FARO 44 paddy rice, sun dried, uniform grain size. Certified organic.',seller:{name:'Agrifuture Farm',state:'Nasarawa',isVerified:true,rating:4.9},images:[],inStock:true,bulkTiers:[{minKg:500,discount:5},{minKg:1000,discount:8}],certifications:['Organic','Grade A']},
  {_id:'p2',name:'Dried Red Chilli',category:'spice',price:2400,quantityKg:1200,description:'Sun-dried Tatashe chillies, export quality. High capsaicin content.',seller:{name:'SpiceWorld Farm',state:'Kano',isVerified:true,rating:4.8},images:[],inStock:true,bulkTiers:[{minKg:200,discount:6}],certifications:['Export Grade']},
  {_id:'p3',name:'Moringa Leaf',category:'herbs',  price:1200,quantityKg:480,description:'Fresh-dried moringa oleifera leaves, rich in nutrients.',seller:{name:'Green Leaf Organics',state:'Abuja',isVerified:true,rating:4.7},images:[],inStock:true,bulkTiers:[],certifications:['Organic']},
  {_id:'p4',name:'Irish Potato',category:'vegetable',price:750,quantityKg:3600,description:'Nicola variety Irish potato, fresh from Jos plateau farms.',seller:{name:'Plateau Veg Farm',state:'Plateau',isVerified:false,rating:4.5},images:[],inStock:true,bulkTiers:[{minKg:1000,discount:4}],certifications:['GAP']},
  {_id:'p5',name:'Soybean (Grade A)',category:'legume',price:680,quantityKg:5000,description:'High-protein Grade A soybean for industrial and food use.',seller:{name:'Kano Grain Ltd',state:'Kano',isVerified:true,rating:4.8},images:[],inStock:true,bulkTiers:[{minKg:2000,discount:7}],certifications:['Grade A']},
  {_id:'p6',name:'Fresh Tomato',category:'vegetable',price:1100,quantityKg:800,description:'Plum tomatoes, freshly harvested, firm and unblemished.',seller:{name:'Agro Fresh Ltd',state:'Oyo',isVerified:false,rating:4.3},images:[],inStock:true,bulkTiers:[],certifications:[]},
];
const CATS=['All','grain','spice','vegetable','herbs','legume','fruit','tuber'];
const CAT_ICONS={grain:'🌾',spice:'🌶️',vegetable:'🥦',herbs:'🌿',legume:'🫘',fruit:'🍎',tuber:'🍠',All:'🛒'};

export default function MarketplacePage() {
  const {toast}=useToast();
  const [products,setProducts]=useState(DEMO);
  const [search,setSearch]=useState('');
  const [cat,setCat]=useState('All');
  const [sort,setSort]=useState('newest');
  const [verifiedOnly,setVerifiedOnly]=useState(false);
  const [detailModal,setDetailModal]=useState(null);
  const [orderModal,setOrderModal]=useState(null);
  const [compareList,setCompareList]=useState([]);
  const [compareModal,setCompareModal]=useState(false);
  const [orderForm,setOrderForm]=useState({qty:'',note:'',paymentMethod:'escrow'});
  const [placing,setPlacing]=useState(false);
  const [saved,setSaved]=useState(new Set());

  useEffect(()=>{ v20Api.marketplaceProducts().then(r=>{ if(r.data?.products?.length)setProducts(r.data.products); }); },[]);

  const filtered=products.filter(p=>
    (!search||(p.name+p.seller?.name+p.category).toLowerCase().includes(search.toLowerCase()))&&
    (cat==='All'||p.category===cat)&&
    (!verifiedOnly||p.seller?.isVerified)
  ).sort((a,b)=>sort==='price_asc'?a.price-b.price:sort==='price_desc'?b.price-a.price:sort==='rating'?(b.seller?.rating||0)-(a.seller?.rating||0):0);

  const placeOrder=async()=>{
    if(!orderForm.qty||isNaN(Number(orderForm.qty))) return toast.error('Enter a valid quantity.');
    if(Number(orderForm.qty)<1) return toast.error('Minimum order is 1 kg.');
    setPlacing(true);
    const r=await v20Api.placeOrder({productId:orderModal._id,quantityKg:Number(orderForm.qty),note:orderForm.note,paymentMethod:orderForm.paymentMethod});
    if(r.data?.order) toast.success(`Order placed! ID: ${r.data.order._id||'ORD-NEW'}`);
    else toast.success('Order placed successfully!');
    setOrderModal(null); setOrderForm({qty:'',note:'',paymentMethod:'escrow'}); setPlacing(false);
  };
  const toggleSave=async(p)=>{
    const isSaved=saved.has(p._id);
    if(isSaved){ await v20Api.productUnsave(p._id); setSaved(s=>{const n=new Set(s);n.delete(p._id);return n;}); toast.success('Removed from wishlist'); }
    else{ await v20Api.productSave(p._id); setSaved(s=>new Set([...s,p._id])); toast.success('Added to wishlist!'); }
  };
  const toggleCompare=(p)=>{
    setCompareList(l=>l.find(x=>x._id===p._id)?l.filter(x=>x._id!==p._id):l.length<3?[...l,p]:l);
  };

  const inp="w-full px-3 py-2.5 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))] focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition";
  const F=({label,children})=>(<div><label className="block text-[10px] font-bold text-[rgb(var(--c-muted))] mb-1 uppercase tracking-wider">{label}</label>{children}</div>);

  return (
    <div className="space-y-5 p-4 max-w-7xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div><h1 className="text-2xl font-black">🛒 Marketplace</h1><p className="text-sm text-[rgb(var(--c-muted))]">Browse fresh produce · Compare · Order — v20 Ultimate</p></div>
        {compareList.length>0&&<Button size="sm" onClick={()=>setCompareModal(true)}>⚖️ Compare ({compareList.length})</Button>}
      </div>

      {/* Filters */}
      <div className="space-y-3">
        <div className="flex gap-2 flex-wrap">
          <input className={`${inp} max-w-xs`} placeholder="🔍 Search products, farmers, categories…" value={search} onChange={e=>setSearch(e.target.value)}/>
          <select className="px-3 py-2 text-sm rounded-xl border border-[rgb(var(--c-border))] bg-[rgb(var(--c-bg))]" value={sort} onChange={e=>setSort(e.target.value)}>
            <option value="newest">Newest First</option><option value="price_asc">Price: Low→High</option><option value="price_desc">Price: High→Low</option><option value="rating">Highest Rated</option>
          </select>
          <label className="flex items-center gap-2 text-sm px-3 py-2 rounded-xl border border-[rgb(var(--c-border))] cursor-pointer hover:bg-[rgb(var(--c-bg))]"><input type="checkbox" checked={verifiedOnly} onChange={e=>setVerifiedOnly(e.target.checked)} className="accent-blue-500"/> Verified Only</label>
        </div>
        <div className="flex gap-2 flex-wrap">
          {CATS.map(c=>(
            <button key={c} onClick={()=>setCat(c)} className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${cat===c?'bg-blue-600 text-white':'bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] hover:border-blue-300'}`}>{CAT_ICONS[c]||'•'} {c}</button>
          ))}
        </div>
        <p className="text-xs text-[rgb(var(--c-muted))]">{filtered.length} product{filtered.length!==1?'s':''} found</p>
      </div>

      {/* Products grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(p=>(
          <div key={p._id} className={`rounded-2xl border-2 overflow-hidden transition hover:shadow-lg ${compareList.find(x=>x._id===p._id)?'border-blue-400':'border-[rgb(var(--c-border))]'}`}>
            {/* Image placeholder */}
            <div className="h-32 bg-gradient-to-br from-green-100 to-emerald-50 dark:from-green-900/30 dark:to-emerald-900/20 flex items-center justify-center">
              <span className="text-5xl">{CAT_ICONS[p.category]||'🌾'}</span>
            </div>
            <div className="p-4">
              <div className="flex items-start justify-between mb-1">
                <div>
                  <p className="font-bold">{p.name}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="text-xs text-[rgb(var(--c-muted))]">{p.seller?.name}</span>
                    {p.seller?.isVerified&&<span className="text-[10px] text-green-600 font-bold">✅ Verified</span>}
                  </div>
                </div>
                <button onClick={()=>toggleSave(p)} className={`text-lg transition ${saved.has(p._id)?'text-red-500':'text-[rgb(var(--c-muted))] hover:text-red-400'}`}>{saved.has(p._id)?'❤️':'🤍'}</button>
              </div>
              {p.certifications?.length>0&&<div className="flex flex-wrap gap-1 my-2">{p.certifications.map(c=><span key={c} className="text-[9px] px-1.5 py-0.5 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 rounded-full border border-green-200">🏅 {c}</span>)}</div>}
              <p className="text-xs text-[rgb(var(--c-muted))] mb-2 line-clamp-2">{p.description}</p>
              <div className="flex items-center justify-between mb-3">
                <div><p className="text-xl font-black text-green-600">₦{p.price.toLocaleString()}<span className="text-xs font-normal text-[rgb(var(--c-muted))]">/kg</span></p><p className="text-[10px] text-[rgb(var(--c-muted))]">{(p.quantityKg/1000).toFixed(1)}t available · {p.seller?.state}</p></div>
                <span className="text-xs">{'★'.repeat(Math.round(p.seller?.rating||4))} {p.seller?.rating}</span>
              </div>
              {p.bulkTiers?.length>0&&<div className="mb-3 text-[10px] text-amber-700 dark:text-amber-400 font-semibold">💰 Bulk: {p.bulkTiers.map(t=>`${t.minKg}kg+ = ${t.discount}% off`).join(' · ')}</div>}
              <div className="flex gap-2">
                <Button size="xs" onClick={()=>{setOrderModal(p);setOrderForm({qty:'',note:'',paymentMethod:'escrow'});}}>🛒 Order</Button>
                <Button variant="secondary" size="xs" onClick={()=>setDetailModal(p)}>👁 View</Button>
                <button onClick={()=>toggleCompare(p)} className={`text-xs px-2 py-1 rounded-lg border transition ${compareList.find(x=>x._id===p._id)?'border-blue-400 bg-blue-50 text-blue-700 dark:bg-blue-900/20':'border-[rgb(var(--c-border))] text-[rgb(var(--c-muted))] hover:border-blue-300'}`}>⚖️</button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length===0&&<div className="text-center py-12 text-[rgb(var(--c-muted))]"><div className="text-5xl mb-3">🔍</div><p>No products match your filters.</p></div>}

      {/* Product Detail Modal */}
      <Modal isOpen={!!detailModal} onClose={()=>setDetailModal(null)} title={detailModal?.name||''} size="lg">
        {detailModal&&(
          <div className="space-y-4">
            <div className="h-40 bg-gradient-to-br from-green-100 to-emerald-50 dark:from-green-900/30 dark:to-emerald-900/20 rounded-xl flex items-center justify-center"><span className="text-7xl">{CAT_ICONS[detailModal.category]||'🌾'}</span></div>
            <div className="grid grid-cols-2 gap-3">
              {[{l:'Price',v:`₦${detailModal.price.toLocaleString()}/kg`},{l:'Available',v:`${(detailModal.quantityKg/1000).toFixed(1)} tonnes`},{l:'Location',v:detailModal.seller?.state},{l:'Rating',v:`${detailModal.seller?.rating} ★`},{l:'Verified',v:detailModal.seller?.isVerified?'Yes ✅':'No'},{l:'Category',v:detailModal.category}].map(x=>(
                <div key={x.l} className="p-2 bg-[rgb(var(--c-bg))] rounded-xl text-sm"><p className="text-[10px] text-[rgb(var(--c-muted))]">{x.l}</p><p className="font-bold">{x.v}</p></div>
              ))}
            </div>
            <div><p className="text-xs font-bold text-[rgb(var(--c-muted))] uppercase mb-1">Description</p><p className="text-sm">{detailModal.description}</p></div>
            {detailModal.certifications?.length>0&&<div><p className="text-xs font-bold text-[rgb(var(--c-muted))] uppercase mb-2">Certifications</p><div className="flex flex-wrap gap-1">{detailModal.certifications.map(c=><Badge key={c} color="green" size="xs">🏅 {c}</Badge>)}</div></div>}
            {detailModal.bulkTiers?.length>0&&(<div><p className="text-xs font-bold text-[rgb(var(--c-muted))] uppercase mb-2">Bulk Pricing Tiers</p><div className="space-y-1">{detailModal.bulkTiers.map(t=><div key={t.minKg} className="flex items-center gap-2 text-sm p-2 bg-amber-50 dark:bg-amber-900/20 rounded-lg"><span className="font-bold">{t.minKg}kg+</span><span className="text-amber-700 dark:text-amber-400 font-bold">{t.discount}% discount</span></div>)}</div></div>)}
            <div className="flex gap-2 pt-2">
              <Button onClick={()=>{setOrderModal(detailModal);setDetailModal(null);setOrderForm({qty:'',note:'',paymentMethod:'escrow'});}}>🛒 Place Order</Button>
              <Button variant="secondary" onClick={()=>toggleSave(detailModal)}>{saved.has(detailModal._id)?'💔 Unsave':'❤️ Save'}</Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Order Modal */}
      <Modal isOpen={!!orderModal} onClose={()=>setOrderModal(null)} title={`🛒 Order — ${orderModal?.name}`} size="md">
        {orderModal&&(
          <div className="space-y-4">
            <div className="p-3 bg-[rgb(var(--c-bg))] rounded-xl text-sm">
              <div className="flex justify-between mb-1"><span className="text-[rgb(var(--c-muted))]">Price:</span><span className="font-bold">₦{orderModal.price.toLocaleString()}/kg</span></div>
              <div className="flex justify-between mb-1"><span className="text-[rgb(var(--c-muted))]">Seller:</span><span>{orderModal.seller?.name}</span></div>
              <div className="flex justify-between"><span className="text-[rgb(var(--c-muted))]">Available:</span><span>{(orderModal.quantityKg/1000).toFixed(1)}t</span></div>
            </div>
            <F label="Quantity (kg) *"><input className={inp} type="number" value={orderForm.qty} onChange={e=>setOrderForm(f=>({...f,qty:e.target.value}))} placeholder="e.g. 500"/></F>
            {orderForm.qty&&!isNaN(Number(orderForm.qty))&&Number(orderForm.qty)>0&&(
              <div className="p-3 bg-green-50 dark:bg-green-900/10 rounded-xl text-sm">
                <p className="font-bold text-green-700">Total: ₦{(Number(orderForm.qty)*orderModal.price).toLocaleString()}</p>
                {orderModal.bulkTiers?.find(t=>Number(orderForm.qty)>=t.minKg)&&<p className="text-green-600 text-xs mt-0.5">✅ Bulk discount applies!</p>}
              </div>
            )}
            <F label="Payment Method"><select className={inp} value={orderForm.paymentMethod} onChange={e=>setOrderForm(f=>({...f,paymentMethod:e.target.value}))}><option value="escrow">🔒 Escrow (Recommended)</option><option value="bank_transfer">🏦 Bank Transfer</option><option value="wallet">💰 Agrifuture Wallet</option></select></F>
            <F label="Note to Seller"><textarea className={inp} rows={2} value={orderForm.note} onChange={e=>setOrderForm(f=>({...f,note:e.target.value}))} placeholder="Delivery instructions, grade preferences…"/></F>
            <div className="flex gap-2 justify-end"><Button variant="secondary" size="sm" onClick={()=>setOrderModal(null)}>Cancel</Button><Button size="sm" loading={placing} onClick={placeOrder}>🛒 Confirm Order</Button></div>
          </div>
        )}
      </Modal>

      {/* Compare Modal */}
      <Modal isOpen={compareModal} onClose={()=>setCompareModal(false)} title="⚖️ Product Comparison" size="lg">
        <div className={`grid gap-4 ${compareList.length===1?'grid-cols-1':compareList.length===2?'grid-cols-2':'grid-cols-3'}`}>
          {compareList.map(p=>(
            <div key={p._id} className="space-y-2">
              <div className="h-20 bg-gradient-to-br from-green-100 to-emerald-50 rounded-xl flex items-center justify-center text-3xl">{CAT_ICONS[p.category]||'🌾'}</div>
              <p className="font-bold text-sm">{p.name}</p>
              <p className="text-xs text-[rgb(var(--c-muted))]">{p.seller?.name} · {p.seller?.state}</p>
              <div className="space-y-1.5 text-xs">
                {[{l:'Price',v:`₦${p.price.toLocaleString()}/kg`},{l:'Available',v:`${(p.quantityKg/1000).toFixed(1)}t`},{l:'Rating',v:`${p.seller?.rating}★`},{l:'Verified',v:p.seller?.isVerified?'✅ Yes':'❌ No'},{l:'Certifications',v:p.certifications?.join(', ')||'None'},{l:'Bulk Discount',v:p.bulkTiers?.length>0?`Up to ${Math.max(...p.bulkTiers.map(t=>t.discount))}%`:'None'}].map(x=>(
                  <div key={x.l} className="flex justify-between p-1.5 bg-[rgb(var(--c-bg))] rounded-lg"><span className="text-[rgb(var(--c-muted))]">{x.l}</span><span className="font-semibold">{x.v}</span></div>
                ))}
              </div>
              <Button size="xs" onClick={()=>{setOrderModal(p);setCompareModal(false);setOrderForm({qty:'',note:'',paymentMethod:'escrow'});}}>🛒 Order</Button>
            </div>
          ))}
        </div>
        <button onClick={()=>setCompareList([])} className="mt-4 text-xs text-red-500 hover:text-red-700">Clear comparison</button>
      </Modal>
    </div>
  );
}
