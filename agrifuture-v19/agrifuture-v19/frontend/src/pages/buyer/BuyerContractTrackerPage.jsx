import { useState } from 'react';
const CONTRACTS = [
  {id:'c1',supplier:'Agrifuture Farm',product:'Rice FARO 44',qty:'5,000 kg',value:'₦24,000,000',start:'2024-10-01',end:'2025-03-31',status:'active',fulfilled:62,milestone:'Delivery 4 of 6 done'},
  {id:'c2',supplier:'SpiceWorld Supply',product:'Dried Red Chilli',qty:'2,400 kg',value:'₦5,760,000',start:'2024-09-15',end:'2025-03-14',status:'active',fulfilled:33,milestone:'Delivery 2 of 6 done'},
  {id:'c3',supplier:'Plateau Veg Farm',product:'Irish Potato',qty:'1,000 kg',value:'₦750,000',start:'2024-07-01',end:'2024-09-30',status:'completed',fulfilled:100,milestone:'All deliveries complete'},
  {id:'c4',supplier:'Kano Grain Ltd',product:'Soya Beans',qty:'3,000 kg',value:'₦6,300,000',start:'2024-11-01',end:'2025-04-30',status:'pending',fulfilled:0,milestone:'Awaiting supplier sign-off'},
];
const statusStyle={active:'bg-green-100 text-green-700',completed:'bg-blue-100 text-blue-700',pending:'bg-yellow-100 text-yellow-700',disputed:'bg-red-100 text-red-700'};

export default function BuyerContractTrackerPage() {
  const [sel, setSel] = useState(null);
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[rgb(var(--c-text))]">Contract Tracker <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 ml-2">v17</span></h1>
          <p className="text-sm text-[rgb(var(--c-muted))]">Monitor active supply contracts, milestones & fulfilment</p>
        </div>
        <button className="px-4 py-2 bg-[rgb(var(--c-accent))] text-white rounded-lg text-sm font-semibold hover:opacity-90">+ New Contract</button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[{l:'Active',v:'2',i:'📄'},{l:'Completed',v:'1',i:'✅'},{l:'Pending',v:'1',i:'⏳'},{l:'Total Value',v:'₦36.8M',i:'💰'}].map(k=>(
          <div key={k.l} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-4 text-center"><div className="text-2xl mb-1">{k.i}</div><div className="text-xl font-bold text-[rgb(var(--c-text))]">{k.v}</div><div className="text-xs text-[rgb(var(--c-muted))]">{k.l}</div></div>
        ))}
      </div>
      <div className="space-y-3">
        {CONTRACTS.map(c=>(
          <div key={c.id} onClick={()=>setSel(sel===c.id?null:c.id)} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-4 cursor-pointer hover:border-[rgb(var(--c-accent))] transition-colors">
            <div className="flex items-center justify-between mb-3">
              <div><div className="font-semibold text-[rgb(var(--c-text))]">{c.product}</div><div className="text-xs text-[rgb(var(--c-muted))]">{c.supplier} · {c.qty} · {c.value}</div></div>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize ${statusStyle[c.status]}`}>{c.status}</span>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-[rgb(var(--c-muted))]"><span>Fulfilment</span><span>{c.fulfilled}%</span></div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden"><div className={`h-full rounded-full ${c.status==='completed'?'bg-blue-500':c.status==='active'?'bg-green-500':'bg-gray-300'}`} style={{width:`${c.fulfilled}%`}}/></div>
            </div>
            {sel===c.id && (
              <div className="mt-4 pt-4 border-t border-[rgb(var(--c-border))] space-y-2">
                <div className="text-sm text-[rgb(var(--c-text))] font-medium">{c.milestone}</div>
                <div className="flex gap-4 text-xs text-[rgb(var(--c-muted))]"><span>Start: {c.start}</span><span>End: {c.end}</span></div>
                <div className="flex gap-2 mt-2">
                  <button className="px-3 py-1.5 text-xs bg-[rgb(var(--c-accent))] text-white rounded-lg hover:opacity-90">View Contract</button>
                  <button className="px-3 py-1.5 text-xs border border-[rgb(var(--c-border))] text-[rgb(var(--c-text))] rounded-lg">Raise Issue</button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
