import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
const PLAN = [{month:'Nov 2024',rice:800,chilli:200,moringa:50},{month:'Dec 2024',rice:1200,chilli:300,moringa:80},{month:'Jan 2025',rice:600,chilli:150,moringa:40},{month:'Feb 2025',rice:700,chilli:180,moringa:45}];
const ITEMS = [
  {product:'Rice FARO 44',category:'grain',monthly:800,unit:'kg',supplier:'Agrifuture Farm',lastPrice:4800,budgetAllocated:3840000,status:'on_track'},
  {product:'Dried Red Chilli',category:'spice',monthly:200,unit:'kg',supplier:'SpiceWorld Supply',lastPrice:2400,budgetAllocated:480000,status:'on_track'},
  {product:'Moringa Powder',category:'herbs',monthly:50,unit:'kg',supplier:'Kano Grain Ltd',lastPrice:3800,budgetAllocated:190000,status:'review'},
];

export default function BuyerDemandPlannerPage() {
  const [showAdd, setShowAdd] = useState(false);
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[rgb(var(--c-text))]">Demand Planner <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 ml-2">v17</span></h1>
          <p className="text-sm text-[rgb(var(--c-muted))]">Plan monthly procurement needs, budgets & supplier allocations</p>
        </div>
        <button onClick={()=>setShowAdd(true)} className="px-4 py-2 bg-[rgb(var(--c-accent))] text-white rounded-lg text-sm font-semibold hover:opacity-90">+ Add Item</button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[{l:'Monthly Budget',v:'₦4.5M',i:'💰'},{l:'Items Planned',v:'3',i:'📋'},{l:'Active Suppliers',v:'3',i:'🌾'},{l:'On Track',v:'2/3',i:'✅'}].map(k=>(
          <div key={k.l} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-4 text-center"><div className="text-2xl mb-1">{k.i}</div><div className="text-xl font-bold text-[rgb(var(--c-text))]">{k.v}</div><div className="text-xs text-[rgb(var(--c-muted))]">{k.l}</div></div>
        ))}
      </div>
      <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-4">
        <h3 className="font-semibold mb-4 text-[rgb(var(--c-text))]">4-Month Procurement Forecast</h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={PLAN}><CartesianGrid strokeDasharray="3 3" opacity={0.3}/><XAxis dataKey="month" tick={{fontSize:11}}/><YAxis tick={{fontSize:11}}/><Tooltip/>
            <Bar dataKey="rice" fill="#10b981" name="Rice (kg)"/><Bar dataKey="chilli" fill="#f59e0b" name="Chilli (kg)"/><Bar dataKey="moringa" fill="#6366f1" name="Moringa (kg)"/>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[rgb(var(--c-border))]"><h3 className="font-semibold text-[rgb(var(--c-text))]">Procurement Plan Items</h3></div>
        {ITEMS.map((item,i)=>(
          <div key={i} className="flex items-center gap-4 px-5 py-4 border-b border-[rgb(var(--c-border))] last:border-0">
            <div className="flex-1"><div className="font-medium text-[rgb(var(--c-text))]">{item.product}</div><div className="text-xs text-[rgb(var(--c-muted))]">{item.supplier} · ₦{item.lastPrice.toLocaleString()}/{item.unit}</div></div>
            <div className="text-right"><div className="font-semibold text-[rgb(var(--c-text))]">{item.monthly.toLocaleString()} {item.unit}/mo</div><div className="text-xs text-[rgb(var(--c-muted))]">₦{item.budgetAllocated.toLocaleString()}</div></div>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${item.status==='on_track'?'bg-green-100 text-green-700':'bg-yellow-100 text-yellow-700'}`}>{item.status==='on_track'?'On Track':'Review'}</span>
            <button className="p-1.5 text-sm border border-[rgb(var(--c-border))] rounded-lg hover:bg-gray-50">✏️</button>
          </div>
        ))}
      </div>
      {showAdd && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-[rgb(var(--c-surface))] rounded-2xl p-6 w-full max-w-md space-y-4">
            <h3 className="font-bold text-lg text-[rgb(var(--c-text))]">Add Procurement Item</h3>
            {['Product Name','Monthly Qty (kg)','Target Price (₦/kg)','Supplier Name'].map(f=>(
              <div key={f}><label className="text-sm font-medium text-[rgb(var(--c-text))]">{f}</label><input placeholder={f} className="mt-1 w-full border border-[rgb(var(--c-border))] rounded-lg p-2.5 text-sm bg-[rgb(var(--c-bg))] text-[rgb(var(--c-text))]"/></div>
            ))}
            <div className="flex gap-3 pt-2"><button onClick={()=>setShowAdd(false)} className="flex-1 py-2.5 bg-[rgb(var(--c-accent))] text-white rounded-xl font-medium text-sm">Add Item</button><button onClick={()=>setShowAdd(false)} className="px-4 py-2.5 border border-[rgb(var(--c-border))] text-[rgb(var(--c-text))] rounded-xl text-sm">Cancel</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
