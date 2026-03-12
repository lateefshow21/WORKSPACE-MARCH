import React, { useState } from "react";
import Ic from "../components/Icon";
import { T, RECURRING_INIT } from "../data/constants";
import { Toggle } from "../components/UI";

export default function PageRecurring({ onOk }) {
  const [items, setItems] = useState(RECURRING_INIT);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ name:"", amt:"", freq:"Monthly", cat:"Other" });

  const toggle = id => setItems(p => p.map(x => x.id===id ? {...x,active:!x.active} : x));
  const remove = id => setItems(p => p.filter(x => x.id!==id));
  const addItem = () => {
    if (!form.name || !form.amt) return;
    setItems(p => [...p, { id:Date.now(), ...form, amt:parseFloat(form.amt), next:"01 Mar", icon:"repeat", c:T.em, active:true }]);
    setForm({ name:"", amt:"", freq:"Monthly", cat:"Other" });
    setAdding(false);
    onOk && onOk("Recurring payment added");
  };

  const active   = items.filter(x => x.active);
  const inactive = items.filter(x => !x.active);
  const monthly  = active.reduce((s,x) => s+x.amt, 0);
  const annual   = monthly * 12;

  return (
    <div className="fu" style={{ display:"flex", flexDirection:"column", gap:18 }}>

      {/* KPI */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14 }}>
        {[
          { l:"Active Payments", v:`${active.length} payments`, c:T.em,  icon:"repeat"   },
          { l:"Monthly Total",   v:`$${monthly.toFixed(2)}`,     c:T.blu, icon:"dollar"   },
          { l:"Annual Total",    v:`$${annual.toFixed(0)}`,       c:T.vio, icon:"calendar" },
        ].map(k => (
          <div key={k.l} className="ch" style={{ background:"var(--card)", borderRadius:20, border:"1px solid var(--brd)", padding:"20px" }}>
            <div style={{ display:"flex",alignItems:"center",gap:12 }}>
              <div style={{ width:44,height:44,borderRadius:13,background:k.c+"1a",display:"flex",alignItems:"center",justifyContent:"center" }}>
                <Ic n={k.icon} s={20} c={k.c}/>
              </div>
              <div>
                <div style={{ fontSize:20,fontWeight:900,color:"var(--ink)",fontFamily:"var(--fd)" }}>{k.v}</div>
                <div style={{ fontSize:12,color:"var(--lite)",marginTop:2 }}>{k.l}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Main list */}
      <div style={{ background:"var(--card)", borderRadius:20, border:"1px solid var(--brd)", padding:"22px" }}>
        <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:18 }}>
          <span style={{ fontWeight:800,fontSize:17,color:"var(--ink)",fontFamily:"var(--fd)" }}>Recurring Payments</span>
          <button className="bp" style={{ fontSize:12,padding:"8px 16px" }}
            onClick={() => setAdding(v => !v)}>
            <Ic n={adding?"x":"plus"} s={14} c="white"/>
            {adding ? "Cancel" : "Add New"}
          </button>
        </div>

        {/* Add form */}
        {adding && (
          <div className="fu" style={{ background:"var(--brd2)",borderRadius:16,padding:"16px 18px",marginBottom:18 }}>
            <div style={{ fontWeight:700,fontSize:14,color:"var(--ink)",marginBottom:12 }}>New Recurring Payment</div>
            <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:10 }}>
              <div>
                <label style={{ fontSize:11,fontWeight:700,color:"var(--mid)",textTransform:"uppercase",letterSpacing:.8,display:"block",marginBottom:5 }}>Name</label>
                <input className="input-field" placeholder="e.g. Netflix" value={form.name}
                  onChange={e=>setForm(f=>({...f,name:e.target.value}))}/>
              </div>
              <div>
                <label style={{ fontSize:11,fontWeight:700,color:"var(--mid)",textTransform:"uppercase",letterSpacing:.8,display:"block",marginBottom:5 }}>Amount</label>
                <input className="input-field" placeholder="0.00" type="number" value={form.amt}
                  onChange={e=>setForm(f=>({...f,amt:e.target.value}))}/>
              </div>
              <div>
                <label style={{ fontSize:11,fontWeight:700,color:"var(--mid)",textTransform:"uppercase",letterSpacing:.8,display:"block",marginBottom:5 }}>Frequency</label>
                <select value={form.freq} onChange={e=>setForm(f=>({...f,freq:e.target.value}))} style={{ width:"100%",padding:"10px 14px" }}>
                  {["Daily","Weekly","Monthly","Quarterly","Yearly"].map(v => <option key={v}>{v}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize:11,fontWeight:700,color:"var(--mid)",textTransform:"uppercase",letterSpacing:.8,display:"block",marginBottom:5 }}>Category</label>
                <select value={form.cat} onChange={e=>setForm(f=>({...f,cat:e.target.value}))} style={{ width:"100%",padding:"10px 14px" }}>
                  {["Streaming","Cloud","Health","Telecom","Software","Other"].map(v => <option key={v}>{v}</option>)}
                </select>
              </div>
            </div>
            <div style={{ display:"flex",gap:10 }}>
              <button className="btn-ghost" style={{ flex:1 }} onClick={()=>setAdding(false)}>Cancel</button>
              <button className="btn-primary" style={{ flex:2 }} disabled={!form.name||!form.amt} onClick={addItem}>Add Payment</button>
            </div>
          </div>
        )}

        {/* Active items */}
        {active.length > 0 && (
          <>
            <div style={{ fontSize:11,fontWeight:700,color:"var(--lite)",textTransform:"uppercase",letterSpacing:.9,marginBottom:8 }}>
              Active ({active.length})
            </div>
            {active.map((item,i) => (
              <div key={item.id} className="fu" style={{ display:"flex",alignItems:"center",gap:14,
                padding:"14px 0",borderBottom:"1px solid var(--brd2)",animationDelay:`${i*40}ms` }}>
                <div style={{ width:46,height:46,borderRadius:13,background:item.c+"1a",
                  display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
                  <Ic n={item.icon} s={20} c={item.c}/>
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:14,fontWeight:600,color:"var(--ink)" }}>{item.name}</div>
                  <div style={{ fontSize:11,color:"var(--lite)",marginTop:2 }}>
                    {item.cat} · {item.freq} · Next: {item.next}
                  </div>
                </div>
                <div style={{ fontSize:16,fontWeight:800,color:"var(--ink)",fontFamily:"var(--fd)",marginRight:12 }}>
                  ${item.amt.toFixed(2)}
                </div>
                <Toggle on={item.active} set={() => toggle(item.id)} color={item.c}/>
                <button onClick={() => remove(item.id)}
                  style={{ width:32,height:32,borderRadius:9,border:"1px solid var(--brd)",
                    background:"none",display:"flex",alignItems:"center",justifyContent:"center",
                    cursor:"pointer",transition:"background .15s",marginLeft:6 }}
                  onMouseEnter={e=>e.currentTarget.style.background=T.redL}
                  onMouseLeave={e=>e.currentTarget.style.background="none"}>
                  <Ic n="trash" s={13} c={T.red}/>
                </button>
              </div>
            ))}
          </>
        )}

        {/* Inactive items */}
        {inactive.length > 0 && (
          <>
            <div style={{ fontSize:11,fontWeight:700,color:"var(--lite)",textTransform:"uppercase",letterSpacing:.9,margin:"16px 0 8px" }}>
              Paused ({inactive.length})
            </div>
            {inactive.map((item,i) => (
              <div key={item.id} className="fu" style={{ display:"flex",alignItems:"center",gap:14,
                padding:"12px 0",borderBottom:"1px solid var(--brd2)",opacity:.6,
                animationDelay:`${i*40}ms` }}>
                <div style={{ width:42,height:42,borderRadius:12,background:"var(--brd2)",
                  display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
                  <Ic n={item.icon} s={18} c="var(--lite)"/>
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:13,fontWeight:600,color:"var(--mid)" }}>{item.name}</div>
                  <div style={{ fontSize:11,color:"var(--lite)",marginTop:1 }}>{item.freq}</div>
                </div>
                <div style={{ fontSize:14,fontWeight:700,color:"var(--mid)",marginRight:12 }}>${item.amt.toFixed(2)}</div>
                <Toggle on={false} set={() => toggle(item.id)}/>
                <button onClick={() => remove(item.id)}
                  style={{ width:30,height:30,borderRadius:8,border:"1px solid var(--brd)",
                    background:"none",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer" }}>
                  <Ic n="trash" s={12} c={T.red}/>
                </button>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
