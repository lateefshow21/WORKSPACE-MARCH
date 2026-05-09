import { useState } from 'react';
const REVIEWS = [
  {id:'rv1',order:'ORD-002411',product:'Rice FARO 44',supplier:'Agrifuture Farm',date:'2024-10-15',rating:5,quality:'Excellent — consistent grain size, no moisture issues.',delivery:'On time',photos:[]},
  {id:'rv2',order:'ORD-002408',product:'Dried Red Chilli',supplier:'SpiceWorld Supply',date:'2024-10-10',rating:4,quality:'Good quality — slight variation in heat level between batches.',delivery:'1 day late',photos:[]},
  {id:'rv3',order:'ORD-002400',product:'Irish Potato',supplier:'Plateau Veg Farm',date:'2024-09-28',rating:3,quality:'Acceptable — some bruising detected in bottom layer of sacks.',delivery:'On time',photos:[]},
];

export default function BuyerQualityReviewPage() {
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({order:'',rating:5,quality:'',delivery:'On time'});

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[rgb(var(--c-text))]">Quality Reviews <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 ml-2">v17</span></h1>
          <p className="text-sm text-[rgb(var(--c-muted))]">Track product quality, supplier ratings & delivery performance</p>
        </div>
        <button onClick={()=>setShowNew(true)} className="px-4 py-2 bg-[rgb(var(--c-accent))] text-white rounded-lg text-sm font-semibold hover:opacity-90">+ Write Review</button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[{l:'Reviews Written',v:'3',i:'⭐'},{l:'Avg Quality Score',v:'4.0/5',i:'📊'},{l:'On-Time Rate',v:'67%',i:'🚚'},{l:'Issues Reported',v:'1',i:'⚠️'}].map(k=>(
          <div key={k.l} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-4 text-center"><div className="text-2xl mb-1">{k.i}</div><div className="text-xl font-bold text-[rgb(var(--c-text))]">{k.v}</div><div className="text-xs text-[rgb(var(--c-muted))]">{k.l}</div></div>
        ))}
      </div>
      <div className="space-y-4">
        {REVIEWS.map(r=>(
          <div key={r.id} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-5">
            <div className="flex justify-between items-start mb-3">
              <div><div className="font-semibold text-[rgb(var(--c-text))]">{r.product}</div><div className="text-xs text-[rgb(var(--c-muted))]">{r.supplier} · {r.order} · {r.date}</div></div>
              <div className="flex gap-0.5">{[1,2,3,4,5].map(s=><span key={s} className={`text-lg ${s<=r.rating?'text-yellow-400':'text-gray-200'}`}>★</span>)}</div>
            </div>
            <p className="text-sm text-[rgb(var(--c-text))] mb-2">🏷️ {r.quality}</p>
            <p className="text-xs text-[rgb(var(--c-muted))]">🚚 Delivery: {r.delivery}</p>
          </div>
        ))}
      </div>
      {showNew && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-[rgb(var(--c-surface))] rounded-2xl p-6 w-full max-w-md space-y-4">
            <h3 className="font-bold text-lg text-[rgb(var(--c-text))]">Write Quality Review</h3>
            <div><label className="text-sm font-medium text-[rgb(var(--c-text))]">Order Number</label><input value={form.order} onChange={e=>setForm({...form,order:e.target.value})} placeholder="ORD-XXXXXX" className="mt-1 w-full border border-[rgb(var(--c-border))] rounded-lg p-2.5 text-sm bg-[rgb(var(--c-bg))] text-[rgb(var(--c-text))]"/></div>
            <div><label className="text-sm font-medium text-[rgb(var(--c-text))]">Rating</label>
              <div className="flex gap-2 mt-2">{[1,2,3,4,5].map(s=><button key={s} onClick={()=>setForm({...form,rating:s})} className={`text-2xl ${s<=form.rating?'text-yellow-400':'text-gray-300'}`}>★</button>)}</div>
            </div>
            <div><label className="text-sm font-medium text-[rgb(var(--c-text))]">Quality Notes</label><textarea value={form.quality} onChange={e=>setForm({...form,quality:e.target.value})} rows={3} placeholder="Describe the product quality, packaging, condition..." className="mt-1 w-full border border-[rgb(var(--c-border))] rounded-lg p-2.5 text-sm bg-[rgb(var(--c-bg))] text-[rgb(var(--c-text))]"/></div>
            <div className="flex gap-3 pt-2"><button onClick={()=>setShowNew(false)} className="flex-1 py-2.5 bg-[rgb(var(--c-accent))] text-white rounded-xl font-medium text-sm">Submit Review</button><button onClick={()=>setShowNew(false)} className="px-4 py-2.5 border border-[rgb(var(--c-border))] text-[rgb(var(--c-text))] rounded-xl text-sm">Cancel</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
