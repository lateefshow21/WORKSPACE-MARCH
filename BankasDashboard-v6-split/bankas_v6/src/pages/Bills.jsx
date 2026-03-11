import React, { useState } from "react";
import Ic from "../components/Icon";
import { T, fmt, BILLS } from "../data/constants";

const getDaysUntil = dueStr => {
  const day = parseInt(dueStr);
  const now = new Date();
  const due = new Date(now.getFullYear(), now.getMonth(), day);
  if (due < now) due.setMonth(due.getMonth() + 1);
  return Math.ceil((due - now) / (1000*60*60*24));
};

export default function PageBills({ onPayBill }) {
  const [bills,  setBills]  = useState(BILLS);
  const [filter, setFilter] = useState("unpaid");

  const unpaid   = bills.filter(b => !b.paid);
  const paid     = bills.filter(b =>  b.paid);
  const shown    = filter === "unpaid" ? unpaid : filter === "paid" ? paid : bills;
  const totalDue = unpaid.reduce((a,b) => a+b.amt, 0);
  const dueSoon  = unpaid.filter(b => { const d=getDaysUntil(b.due); return d>=0&&d<=3; });

  return (
    <div className="fu" style={{ display:"flex", flexDirection:"column", gap:18 }}>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14 }}>
        {[
          { l:"Total Due",       v:fmt(totalDue),  c:T.red, icon:"receipt"  },
          { l:"Paid This Month", v:fmt(bills.filter(b=>b.paid).reduce((a,b)=>a+b.amt,0)), c:T.em, icon:"okC" },
          { l:"Upcoming",        v:`${unpaid.length} bills`, c:T.amb, icon:"calendar" },
          { l:"Auto-Pay",        v:`${bills.filter(b=>b.autopay).length} active`, c:T.blu, icon:"refresh" },
        ].map(k => (
          <div key={k.l} className="ch" style={{ background:"var(--card)", borderRadius:20, border:"1px solid var(--brd)", padding:"20px" }}>
            <div style={{ width:44,height:44,borderRadius:13,background:k.c+"1a", display:"flex",alignItems:"center",justifyContent:"center",marginBottom:12 }}>
              <Ic n={k.icon} s={20} c={k.c}/>
            </div>
            <div style={{ fontSize:22,fontWeight:900,color:"var(--ink)",fontFamily:"var(--fd)",marginBottom:4 }}>{k.v}</div>
            <div style={{ fontSize:12,color:"var(--lite)" }}>{k.l}</div>
          </div>
        ))}
      </div>

      {dueSoon.length > 0 && (
        <div style={{ display:"flex",gap:10,padding:"14px 18px",borderRadius:16,
          background:T.ambL,border:`1.5px solid ${T.ambM}`,alignItems:"center" }}>
          <Ic n="warn" s={18} c={T.amb} st={{ flexShrink:0 }}/>
          <div>
            <div style={{ fontSize:13,fontWeight:700,color:T.amb }}>Bills Due Soon</div>
            <div style={{ fontSize:12,color:T.amb,opacity:.85,marginTop:1 }}>
              {dueSoon.map(b=>`${b.name} (${getDaysUntil(b.due)}d)`).join(" · ")}
            </div>
          </div>
        </div>
      )}

      <div style={{ background:"var(--card)", borderRadius:20, border:"1px solid var(--brd)", padding:"22px" }}>
        <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:18 }}>
          <span style={{ fontWeight:800,fontSize:17,color:"var(--ink)",fontFamily:"var(--fd)" }}>Bills & Utilities</span>
          <div className="seg">
            {["all","unpaid","paid"].map(f => (
              <button key={f} className={`tb${filter===f?" on":""}`}
                onClick={() => setFilter(f)} style={{ textTransform:"capitalize" }}>{f}</button>
            ))}
          </div>
        </div>
        <div style={{ display:"flex", flexDirection:"column", gap:2 }}>
          {shown.map((b,i) => {
            const days = getDaysUntil(b.due);
            const soon = !b.paid && days >= 0 && days <= 3;
            return (
              <div key={b.id} className="fu"
                style={{ display:"flex",alignItems:"center",gap:14,padding:"14px 12px",
                  borderRadius:14,transition:"background .15s",animationDelay:`${i*35}ms` }}
                onMouseEnter={e => e.currentTarget.style.background="var(--brd2)"}
                onMouseLeave={e => e.currentTarget.style.background="transparent"}>
                <div style={{ width:48,height:48,borderRadius:14,background:b.c+"1a",
                  display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
                  <Ic n={b.icon} s={20} c={b.c}/>
                </div>
                <div style={{ flex:1,minWidth:0 }}>
                  <div style={{ display:"flex",alignItems:"center",gap:7,marginBottom:3 }}>
                    <span style={{ fontSize:14,fontWeight:700,color:"var(--ink)" }}>{b.name}</span>
                    {b.autopay && (
                      <span style={{ fontSize:10,fontWeight:700,color:T.em,background:T.emL,
                        padding:"1px 7px",borderRadius:20,display:"flex",alignItems:"center",gap:3 }}>
                        <Ic n="refresh" s={9} c={T.em}/>Auto
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize:12,color:"var(--lite)" }}>
                    {b.cat} · Due {b.due}
                    {!b.paid && (
                      <span style={{ color:soon?T.amb:"var(--lite)",fontWeight:soon?700:400,marginLeft:6 }}>
                        ({days}d)
                      </span>
                    )}
                  </div>
                </div>
                <div style={{ display:"flex",alignItems:"center",gap:10,flexShrink:0 }}>
                  <span style={{ fontSize:16,fontWeight:900,color:"var(--ink)",fontFamily:"var(--fd)" }}>
                    {fmt(b.amt)}
                  </span>
                  {b.paid
                    ? <span style={{ fontSize:11,fontWeight:700,color:T.em,background:T.emL,padding:"4px 12px",borderRadius:20 }}>Paid</span>
                    : <button className="bp" style={{ fontSize:12,padding:"8px 18px" }} onClick={() => onPayBill(b)}>Pay Now</button>
                  }
                </div>
              </div>
            );
          })}
        </div>
        {shown.length === 0 && (
          <div style={{ textAlign:"center",padding:"36px 0",color:"var(--lite)",fontSize:14 }}>
            {filter==="paid" ? "No paid bills yet." : "All caught up! 🎉"}
          </div>
        )}
        {shown.length > 0 && (
          <div style={{ marginTop:16,padding:"13px 16px",background:"var(--brd2)",borderRadius:14,
            display:"flex",justifyContent:"space-between",alignItems:"center" }}>
            <span style={{ fontSize:13,color:"var(--mid)" }}>{shown.length} bill{shown.length!==1?"s":""}</span>
            <span style={{ fontSize:14,fontWeight:800,color:"var(--ink)",fontFamily:"var(--fd)" }}>
              Total: {fmt(shown.reduce((a,b)=>a+b.amt,0))}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
