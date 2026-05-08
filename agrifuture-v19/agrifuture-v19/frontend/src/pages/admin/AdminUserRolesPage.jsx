import { useState } from 'react';
const ROLES = [
  {role:'Farmer',count:1248,active:1102,pending:146,verified:884,icon:'🌾',color:'green'},
  {role:'Buyer',count:842,active:780,pending:62,verified:661,icon:'🛒',color:'blue'},
  {role:'Transporter',count:317,active:288,pending:29,verified:241,icon:'🚛',color:'purple'},
  {role:'Admin',count:8,active:8,pending:0,verified:8,icon:'⚙️',color:'red'},
];
const colorMap={green:'bg-green-100 text-green-700',blue:'bg-blue-100 text-blue-700',purple:'bg-purple-100 text-purple-700',red:'bg-red-100 text-red-700'};

export default function AdminUserRolesPage() {
  const [activeRole, setActiveRole] = useState(null);
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[rgb(var(--c-text))]">User Roles & Access <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 ml-2">v17</span></h1>
          <p className="text-sm text-[rgb(var(--c-muted))]">Manage user roles, permissions and access control</p>
        </div>
        <button className="px-4 py-2 bg-[rgb(var(--c-accent))] text-white rounded-lg text-sm font-semibold hover:opacity-90">+ Invite Admin</button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {ROLES.map(r=>(
          <div key={r.role} onClick={()=>setActiveRole(activeRole===r.role?null:r.role)} className={`bg-[rgb(var(--c-surface))] border rounded-xl p-4 cursor-pointer transition-all hover:shadow-md ${activeRole===r.role?'border-[rgb(var(--c-accent))]':'border-[rgb(var(--c-border))]'}`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-2xl">{r.icon}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${colorMap[r.color]}`}>{r.role}</span>
            </div>
            <div className="text-2xl font-bold text-[rgb(var(--c-text))]">{r.count.toLocaleString()}</div>
            <div className="text-xs text-[rgb(var(--c-muted))]">{r.active} active · {r.pending} pending</div>
          </div>
        ))}
      </div>

      {activeRole && (() => {
        const r = ROLES.find(x=>x.role===activeRole);
        return (
          <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-5">
            <h3 className="font-semibold text-lg mb-4 text-[rgb(var(--c-text))]">{r.icon} {r.role} Role Details</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
              {[{l:'Total',v:r.count},{l:'Active',v:r.active},{l:'Pending',v:r.pending},{l:'Verified',v:r.verified}].map(s=>(
                <div key={s.l} className="bg-gray-50 rounded-lg p-3 text-center">
                  <div className="text-lg font-bold text-[rgb(var(--c-text))]">{s.v}</div>
                  <div className="text-xs text-[rgb(var(--c-muted))]">{s.l}</div>
                </div>
              ))}
            </div>
            <div>
              <div className="text-sm font-semibold text-[rgb(var(--c-text))] mb-2">Permissions</div>
              <div className="flex flex-wrap gap-2">
                {(r.role==='Farmer'?['View marketplace','List products','Accept orders','Create shipments','View earnings','Upload documents']:
                  r.role==='Buyer'?['Browse products','Place orders','Track shipments','Manage contracts','View price history','Rate suppliers']:
                  r.role==='Transporter'?['Accept shipment bids','Manage fleet','Track earnings','View routes','Log expenses']:
                  ['Manage all users','View platform analytics','Process payouts','Configure platform','Review KYC','Broadcast notifications']
                ).map(p=>(
                  <span key={p} className="text-xs px-2.5 py-1 bg-[rgb(var(--c-bg))] border border-[rgb(var(--c-border))] rounded-full text-[rgb(var(--c-text))]">{p}</span>
                ))}
              </div>
            </div>
          </div>
        );
      })()}

      <div className="bg-[rgb(var(--c-surface))] border border-[rgb(var(--c-border))] rounded-xl p-4">
        <h3 className="font-semibold mb-3 text-[rgb(var(--c-text))]">Platform Access Summary</h3>
        <div className="space-y-3">
          {[{label:'Verified users',count:1794,total:2415,pct:74},{label:'Active this month',count:2102,total:2415,pct:87},{label:'KYC approved',count:1794,total:2415,pct:74}].map(s=>(
            <div key={s.label}>
              <div className="flex justify-between text-sm mb-1"><span className="text-[rgb(var(--c-text))]">{s.label}</span><span className="text-[rgb(var(--c-muted))]">{s.count.toLocaleString()} / {s.total.toLocaleString()} ({s.pct}%)</span></div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-[rgb(var(--c-accent))] rounded-full" style={{width:`${s.pct}%`}}/></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
