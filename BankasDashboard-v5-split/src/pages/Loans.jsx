import React from "react";
import Ic from "../components/Icon";
import { T, fmt, LOANS } from "../data/constants";
import { KpiCard } from "../components/Charts";

function PageLoans(){
  return(
    <div className="fu" style={{display:"flex",flexDirection:"column",gap:18}}>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:14}}>
        {[{l:"Total Debt",v:fmt(LOANS.reduce((a,l)=>a+l.total,0)),icon:"bank",c:T.red},{l:"Amount Paid",v:fmt(LOANS.reduce((a,l)=>a+l.paid,0)),icon:"okC",c:T.em},{l:"Monthly Payment",v:fmt(LOANS.reduce((a,l)=>a+l.monthly,0)),icon:"calendar",c:T.blu}].map(k=>(
          <div key={k.l} className="ch" style={{background:"var(--card)",borderRadius:20,border:"1px solid var(--brd)",padding:"20px",boxShadow:"0 1px 3px rgba(15,23,42,.05)"}}>
            <div style={{width:44,height:44,borderRadius:13,background:k.c+"1a",display:"flex",alignItems:"center",justifyContent:"center",marginBottom:12}}><Ic n={k.icon||"bank"} s={20} c={k.c}/></div>
            <div style={{fontSize:24,fontWeight:900,color:"var(--ink)",fontFamily:"var(--fd)",marginBottom:4}}>{k.v}</div>
            <div style={{fontSize:12,color:"var(--lite)"}}>{k.l}</div>
          </div>
        ))}
      </div>
      {LOANS.map((loan,i)=>{const pct=Math.round((loan.paid/loan.total)*100);const rem=loan.total-loan.paid;return(
        <div key={loan.id} className="ch fu" style={{background:"var(--card)",borderRadius:20,border:"1px solid var(--brd)",padding:"22px",animationDelay:`${i*80}ms`}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16}}>
            <div style={{display:"flex",alignItems:"center",gap:12}}>
              <div style={{width:46,height:46,borderRadius:14,background:loan.c+"1a",display:"flex",alignItems:"center",justifyContent:"center"}}><Ic n="bank" s={20} c={loan.c}/></div>
              <div><div style={{fontSize:16,fontWeight:700,color:"var(--ink)"}}>{loan.name}</div><div style={{fontSize:12,color:"var(--lite)",marginTop:2}}>Rate: {loan.rate}% · Next: {loan.next}</div></div>
            </div>
            <div style={{textAlign:"right"}}>
              <div style={{fontSize:11,color:"var(--lite)"}}>Monthly</div>
              <div style={{fontSize:20,fontWeight:900,color:loan.c,fontFamily:"var(--fd)"}}>{fmt(loan.monthly)}</div>
            </div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:14,marginBottom:16}}>
            {[["Total Loan",fmt(loan.total)],["Paid",fmt(loan.paid)],["Remaining",fmt(rem)]].map(([k,v])=>(
              <div key={k} style={{background:"var(--brd2)",borderRadius:12,padding:"12px 14px"}}>
                <div style={{fontSize:11,color:"var(--lite)",marginBottom:4}}>{k}</div>
                <div style={{fontSize:15,fontWeight:800,color:"var(--ink)",fontFamily:"var(--fd)"}}>{v}</div>
              </div>
            ))}
          </div>
          <div style={{marginBottom:8,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <span style={{fontSize:12,color:"var(--mid)"}}>Repayment Progress</span>
            <span style={{fontSize:13,fontWeight:800,color:loan.c}}>{pct}%</span>
          </div>
          <div className="pb"><div className="pf" style={{width:`${pct}%`,background:`linear-gradient(90deg,${loan.c},${loan.c}cc)`}}/></div>
          <div style={{marginTop:14,display:"flex",gap:10}}>
            <button className="bg2" style={{flex:1,justifyContent:"center",fontSize:13}}>View Schedule</button>
            <button className="bp" style={{flex:1,justifyContent:"center",fontSize:13}}>Make Payment</button>
          </div>
        </div>
      );})}
    </div>
  );
}

// ── Analytics Page ────────────────────────────────────────────────────────────

export default PageLoans;
