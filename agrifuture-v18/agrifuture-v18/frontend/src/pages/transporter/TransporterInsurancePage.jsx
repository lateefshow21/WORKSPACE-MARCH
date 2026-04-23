import { useState } from 'react';
const POLICIES = [
  {id:'p1',type:'Vehicle Insurance',provider:'AIICO',vehicle:'ABJ-384-HG',policyNo:'AI-2024-448',premium:240000,expiry:'2025-06-30',status:'active',covered:'Comprehensive',daysLeft:253},
  {id:'p2',type:'Vehicle Insurance',provider:'Leadway',vehicle:'FCT-123-KL',policyNo:'LW-2024-5678',premium:180000,expiry:'2025-08-15',status:'active',covered:'Third Party + Fire',daysLeft:309},
  {id:'p3',type:'Vehicle Insurance',provider:'AIICO',vehicle:'ABJ-512-YZ',policyNo:'AI-2024-6789',premium:320000,expiry:'2025-02-28',status:'expiring',covered:'Comprehensive',daysLeft:131},
  {id:'p4',type:'Goods in Transit',provider:'AXA Mansard',vehicle:'All Vehicles',policyNo:'AXA-GIT-2024-112',premium:96000,expiry:'2024-12-31',status:'active',covered:'Up to ₦5M per trip',daysLeft:82},
];
const statusStyle={active:'bg-green-100 text-green-700',expiring:'bg-yellow-100 text-yellow-700',expired:'bg-red-100 text-red-700'};

export default function TransporterInsurancePage() {
  const [showAdd, setShowAdd] = useState(false);
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[rgb(var(--c-text))]">Insurance & Compliance <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 ml-2">v17</span></h1>
          <p className="text-sm text-[rgb(var(--c-muted))]">Track vehicle insurance, roadworthiness & compliance documents</p>
        </div>
        <button onClick={()=>setShowAdd(true)} className="px-4 py-2 bg-[rgb(var(--c-accent))] text-white rounded-lg text-sm font-semibold hover:opacity-90">+ Add Policy</button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[{l:'Active Policies',v:'4',i:'🛡️'},{l:'Expiring Soon',v:'2',i:'⚠️'},{l:'Annual Premium',v:'₦836K',i:'💰'},{l:'Coverage',v:'3 Vehicles',i:'🚛'}].map(k=>(
          <div key={k.l} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-4 text-center"><div className="text-2xl mb-1">{k.i}</div><div className="text-xl font-bold text-[rgb(var(--c-text))]">{k.v}</div><div className="text-xs text-[rgb(var(--c-muted))]">{k.l}</div></div>
        ))}
      </div>
      <div className="space-y-3">
        {POLICIES.map(p=>(
          <div key={p.id} className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-5">
            <div className="flex justify-between items-start mb-3">
              <div><div className="font-semibold text-[rgb(var(--c-text))]">{p.type}</div><div className="text-xs text-[rgb(var(--c-muted))]">{p.provider} · {p.policyNo} · {p.vehicle}</div></div>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusStyle[p.status]}`}>{p.status==='expiring'?`Expiring in ${p.daysLeft}d`:p.status}</span>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center text-sm">
              <div><div className="font-semibold text-[rgb(var(--c-text))]">₦{p.premium.toLocaleString()}</div><div className="text-xs text-[rgb(var(--c-muted))]">Annual Premium</div></div>
              <div><div className="font-semibold text-[rgb(var(--c-text))]">{p.expiry}</div><div className="text-xs text-[rgb(var(--c-muted))]">Expiry Date</div></div>
              <div><div className="font-semibold text-[rgb(var(--c-text))] truncate">{p.covered}</div><div className="text-xs text-[rgb(var(--c-muted))]">Coverage Type</div></div>
            </div>
            {p.status==='expiring' && <div className="mt-3 flex gap-2"><button className="px-3 py-1.5 text-xs bg-yellow-500 text-white rounded-lg hover:bg-yellow-600">Renew Now</button><button className="px-3 py-1.5 text-xs border border-[rgb(var(--c-border))] text-[rgb(var(--c-text))] rounded-lg">Download Policy</button></div>}
          </div>
        ))}
      </div>
      {showAdd && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-[rgb(var(--c-surface))] rounded-2xl p-6 w-full max-w-md space-y-4">
            <h3 className="font-bold text-lg text-[rgb(var(--c-text))]">Add Insurance Policy</h3>
            {['Policy Number','Provider','Vehicle Plate','Expiry Date','Annual Premium (₦)'].map(f=>(
              <div key={f}><label className="text-sm font-medium text-[rgb(var(--c-text))]">{f}</label><input type={f.includes('Date')?'date':f.includes('Premium')?'number':'text'} placeholder={f} className="mt-1 w-full border border-[rgb(var(--c-border))] rounded-lg p-2.5 text-sm bg-[rgb(var(--c-bg))] text-[rgb(var(--c-text))]"/></div>
            ))}
            <div className="flex gap-3 pt-2"><button onClick={()=>setShowAdd(false)} className="flex-1 py-2.5 bg-[rgb(var(--c-accent))] text-white rounded-xl font-medium text-sm">Save Policy</button><button onClick={()=>setShowAdd(false)} className="px-4 py-2.5 border border-[rgb(var(--c-border))] text-[rgb(var(--c-text))] rounded-xl text-sm">Cancel</button></div>
          </div>
        </div>
      )}
    </div>
  );
}
