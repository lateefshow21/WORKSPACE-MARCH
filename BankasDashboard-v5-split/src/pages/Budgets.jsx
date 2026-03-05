import React from "react";
import Ic from "../components/Icon";
import { T, fmt, BUDGETS } from "../data/constants";

function PageBudgets({budgets:budgetsProp,onEditBudgets}){
  const budgets=budgetsProp||BUDGETS;
  const totalBudget=budgets.reduce((a,b)=>a+b.budget,0);
  const totalSpent=budgets.reduce((a,b)=>a+b.spent,0);
  return(
    <div className="fu" style={{display:"flex",flexDirection:"column",gap:18}}>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:14}}>
        {[{l:"Total Budget",v:fmt(totalBudget),c:T.em,icon:"coins"},{l:"Total Spent",v:fmt(totalSpent),c:totalSpent>totalBudget?T.red:T.em,icon:"bag"},{l:"Remaining",v:fmt(totalBudget-totalSpent),c:T.blu,icon:"wallet"}].map(k=>(
          <div key={k.l} className="ch" style={{background:"var(--card)",borderRadius:20,border:"1px solid var(--brd)",padding:"20px"}}>
            <div style={{width:44,height:44,borderRadius:13,background:k.c+"1a",display:"flex",alignItems:"center",justifyContent:"center",marginBottom:12}}><Ic n={k.icon} s={20} c={k.c}/></div>
            <div style={{fontSize:24,fontWeight:900,color:"var(--ink)",fontFamily:"var(--fd)",marginBottom:4}}>{k.v}</div>
            <div style={{fontSize:12,color:"var(--lite)"}}>{k.l}</div>
          </div>
        ))}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
        {budgets.map((b,i)=>{const pct=Math.min(100,Math.round((b.spent/b.budget)*100));const over=b.spent>b.budget;return(
          <div key={b.cat} className="ch fu" style={{background:"var(--card)",borderRadius:18,border:"1px solid var(--brd)",padding:"18px 20px",animationDelay:`${i*50}ms`}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12}}>
              <div style={{display:"flex",alignItems:"center",gap:10}}>
                <div style={{width:36,height:36,borderRadius:10,background:b.c+"1a",display:"flex",alignItems:"center",justifyContent:"center"}}><span style={{width:10,height:10,borderRadius:3,background:b.c,display:"inline-block"}}/></div>
                <div style={{fontSize:14,fontWeight:700,color:"var(--ink)"}}>{b.cat}</div>
              </div>
              {over&&<span style={{fontSize:10,fontWeight:700,color:T.red,background:T.redL,padding:"2px 8px",borderRadius:8}}>Over Budget</span>}
            </div>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
              <span style={{fontSize:13,color:"var(--mid)"}}>Spent: <strong style={{color:over?T.red:"var(--ink)"}}>{fmt(b.spent)}</strong></span>
              <span style={{fontSize:13,color:"var(--mid)"}}>Budget: <strong style={{color:"var(--ink)"}}>{fmt(b.budget)}</strong></span>
            </div>
            <div className="pb"><div className="pf" style={{width:`${pct}%`,background:`linear-gradient(90deg,${over?T.red:b.c},${over?T.red:b.c}bb)`}}/></div>
            <div style={{fontSize:11,color:"var(--lite)",marginTop:7,textAlign:"right"}}>{pct}% used{over?` · ${fmt(b.spent-b.budget)} over`:" · "+fmt(b.budget-b.spent)+" left"}</div>
          </div>
        );})}
      </div>
    </div>
  );
}

// ── Bills Page ────────────────────────────────────────────────────────────────

export default PageBudgets;
