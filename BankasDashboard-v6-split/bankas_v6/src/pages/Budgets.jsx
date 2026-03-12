import React, { useState } from "react";
import Ic from "../components/Icon";
import { T, fmt, BUDGETS } from "../data/constants";
import { Chip } from "../components/UI";

export default function PageBudgets({ budgets: budgetsProp, onEditBudgets }) {
  const budgets = budgetsProp || BUDGETS;
  const [view, setView] = useState("grid");
  const totalBudget = budgets.reduce((a,b) => a+b.budget, 0);
  const totalSpent  = budgets.reduce((a,b) => a+b.spent,  0);
  const overBudget  = budgets.filter(b => b.spent > b.budget);
  const onTrack     = budgets.filter(b => b.spent <= b.budget * 0.8);

  return (
    <div className="fu" style={{ display:"flex", flexDirection:"column", gap:18 }}>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14 }}>
        {[
          { l:"Total Budget",  v:fmt(totalBudget), c:T.em,  icon:"coins"  },
          { l:"Total Spent",   v:fmt(totalSpent),  c:totalSpent>totalBudget?T.red:T.em, icon:"bag" },
          { l:"Remaining",     v:fmt(totalBudget-totalSpent), c:T.blu, icon:"wallet" },
          { l:"Over Budget",   v:`${overBudget.length} item${overBudget.length!==1?"s":""}`, c:overBudget.length>0?T.red:T.em, icon:"warn" },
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

      {/* Overall health */}
      <div style={{ background:"var(--card)", borderRadius:20, border:"1px solid var(--brd)", padding:"22px" }}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:14 }}>
          <div>
            <div style={{ fontWeight:700,fontSize:16,color:"var(--ink)",fontFamily:"var(--fd)" }}>Budget Health</div>
            <div style={{ fontSize:12,color:"var(--lite)",marginTop:2 }}>{onTrack.length} of {budgets.length} on track · {overBudget.length} exceeded</div>
          </div>
          <div style={{ display:"flex", gap:8 }}>
            <button className="bg2" style={{ fontSize:12,padding:"7px 14px" }} onClick={() => setView(v=>v==="grid"?"list":"grid")}>
              <Ic n="sliders" s={14} c="var(--mid)"/>{view==="grid"?"List View":"Grid View"}
            </button>
            <button className="bp" style={{ fontSize:12,padding:"8px 16px" }} onClick={onEditBudgets}>
              <Ic n="sliders" s={14} c="white"/>Edit Budgets
            </button>
          </div>
        </div>
        <div style={{ marginBottom:6 }}>
          <div style={{ display:"flex",justifyContent:"space-between",marginBottom:6 }}>
            <span style={{ fontSize:13,color:"var(--mid)" }}>Spent <strong style={{ color:"var(--ink)" }}>{fmt(totalSpent)}</strong> of {fmt(totalBudget)}</span>
            <span style={{ fontSize:13,fontWeight:800, color:totalSpent>totalBudget?T.red:T.em }}>{Math.round((totalSpent/totalBudget)*100)}%</span>
          </div>
          <div className="pb" style={{ height:10 }}>
            <div className="pf" style={{ width:`${Math.min(100,(totalSpent/totalBudget)*100)}%`,
              background:totalSpent>totalBudget?`linear-gradient(90deg,${T.red},${T.red}bb)`:`linear-gradient(90deg,${T.em},${T.em6})` }}/>
          </div>
        </div>
      </div>

      {overBudget.length > 0 && (
        <div style={{ display:"flex",gap:10,padding:"14px 18px",borderRadius:16,
          background:T.redL,border:`1.5px solid ${T.redM}`,alignItems:"flex-start" }}>
          <Ic n="warn" s={18} c={T.red} st={{ flexShrink:0,marginTop:1 }}/>
          <div>
            <div style={{ fontSize:14,fontWeight:700,color:T.red }}>Budget Exceeded</div>
            <div style={{ fontSize:12,color:T.red,opacity:.8,marginTop:2 }}>
              {overBudget.map(b=>`${b.cat}: ${fmt(b.spent-b.budget)} over`).join(" · ")}
            </div>
          </div>
        </div>
      )}

      <div style={{ display:view==="grid"?"grid":"flex", gridTemplateColumns:view==="grid"?"1fr 1fr":undefined,
        flexDirection:view==="list"?"column":undefined, gap:16 }}>
        {budgets.map((b,i) => {
          const pct  = Math.min(100,Math.round((b.spent/b.budget)*100));
          const over = b.spent > b.budget;
          const warn = !over && pct >= 80;
          const sc   = over ? T.red : warn ? T.amb : T.em;
          return (
            <div key={b.cat} className="ch fu" style={{ background:"var(--card)", borderRadius:18,
              border:`1px solid ${over?T.redM:"var(--brd)"}`, padding:"18px 20px",
              animationDelay:`${i*50}ms` }}>
              <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12 }}>
                <div style={{ display:"flex",alignItems:"center",gap:10 }}>
                  <div style={{ width:38,height:38,borderRadius:11,background:b.c+"1a",
                    display:"flex",alignItems:"center",justifyContent:"center" }}>
                    <Ic n={b.icon||"bag"} s={17} c={b.c}/>
                  </div>
                  <div>
                    <div style={{ fontSize:14,fontWeight:700,color:"var(--ink)" }}>{b.cat}</div>
                    <div style={{ fontSize:11,color:"var(--lite)",marginTop:1 }}>{fmt(Math.max(0,b.budget-b.spent))} remaining</div>
                  </div>
                </div>
                {over && <span style={{ fontSize:10,fontWeight:700,color:T.red,background:T.redL,padding:"2px 8px",borderRadius:8 }}>Over Budget</span>}
                {warn && !over && <span style={{ fontSize:10,fontWeight:700,color:T.amb,background:T.ambL,padding:"2px 8px",borderRadius:8 }}>Near Limit</span>}
              </div>
              <div style={{ display:"flex",justifyContent:"space-between",marginBottom:8 }}>
                <span style={{ fontSize:13,color:"var(--mid)" }}>Spent: <strong style={{ color:over?T.red:"var(--ink)" }}>{fmt(b.spent)}</strong></span>
                <span style={{ fontSize:13,color:"var(--mid)" }}>Budget: <strong style={{ color:"var(--ink)" }}>{fmt(b.budget)}</strong></span>
              </div>
              <div className="pb">
                <div className="pf" style={{ width:`${pct}%`,background:`linear-gradient(90deg,${sc},${sc}bb)` }}/>
              </div>
              <div style={{ fontSize:11,color:"var(--lite)",marginTop:7,textAlign:"right" }}>
                {pct}% used{over?` · ${fmt(b.spent-b.budget)} over`:" · "+fmt(b.budget-b.spent)+" left"}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
