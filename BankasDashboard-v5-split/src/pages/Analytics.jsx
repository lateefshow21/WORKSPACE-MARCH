import React from "react";
import { T, fmt, fmtK, fmtPct, SPEND_CATS, LINE_D } from "../data/constants";
import { DonutChart, LineChart } from "../components/Charts";

function PageAnalytics(){
  const [metric,setMetric]=useState("balance");
  const data=LINE_D[metric]||LINE_D.balance;
  const color=metric==="balance"?T.em:metric==="income"?T.blu:T.vio;
  return(
    <div className="fu" style={{display:"flex",flexDirection:"column",gap:18}}>
      <div style={{background:"var(--card)",borderRadius:20,border:"1px solid var(--brd)",padding:"22px"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:20}}>
          <span style={{fontWeight:800,fontSize:17,color:"var(--ink)",fontFamily:"var(--fd)"}}>Wealth Overview</span>
          <div className="seg">{[["balance","Balance"],["income","Income"]].map(([v,l])=><button key={v} className={`tb${metric===v?" on":""}`} onClick={()=>setMetric(v)}>{l}</button>)}</div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12,marginBottom:20}}>
          {[{l:"Current Value",v:fmtK(data[data.length-1]),c:color},{l:"Peak",v:fmtK(Math.max(...data)),c:T.em},{l:"YoY Change",v:fmtPct(((data[data.length-1]-data[0])/data[0])*100),c:T.em}].map(s=>(
            <div key={s.l} style={{background:"var(--brd2)",borderRadius:14,padding:"14px 16px"}}>
              <div style={{fontSize:11,color:"var(--lite)",marginBottom:6}}>{s.l}</div>
              <div style={{fontSize:20,fontWeight:900,color:s.c,fontFamily:"var(--fd)"}}>{s.v}</div>
            </div>
          ))}
        </div>
        <LineChart data={data} label={metric} color={color}/>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:18}}>
        <div style={{background:"var(--card)",borderRadius:20,border:"1px solid var(--brd)",padding:"22px"}}>
          <div style={{fontWeight:700,fontSize:16,color:"var(--ink)",fontFamily:"var(--fd)",marginBottom:18}}>Spending Breakdown</div>
          <DonutChart data={SPEND_CATS}/>
        </div>
        <div style={{background:"var(--card)",borderRadius:20,border:"1px solid var(--brd)",padding:"22px"}}>
          <div style={{fontWeight:700,fontSize:16,color:"var(--ink)",fontFamily:"var(--fd)",marginBottom:18}}>Top Spending</div>
          {SPEND_CATS.map((c,i)=>(
            <div key={c.l} className="fu" style={{marginBottom:14,animationDelay:`${i*60}ms`}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}>
                <span style={{fontSize:13,fontWeight:600,color:"var(--ink)"}}>{c.l}</span>
                <div style={{display:"flex",gap:8,alignItems:"center"}}><span style={{fontSize:11,color:"var(--lite)"}}>{c.pct}%</span><span style={{fontSize:13,fontWeight:700,color:"var(--ink)"}}>{fmt(c.amt)}</span></div>
              </div>
              <div className="pb"><div className="pf" style={{width:`${c.pct}%`,background:`linear-gradient(90deg,${c.c},${c.c}bb)`}}/></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Budgets Page ──────────────────────────────────────────────────────────────

export default PageAnalytics;
