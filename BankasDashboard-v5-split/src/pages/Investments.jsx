import React from "react";
import Ic from "../components/Icon";
import { T, fmt, fmtPct, INVEST_PORTFOLIO } from "../data/constants";
import { KpiCard, DonutChart } from "../components/Charts";

function PageInvestments(){
  const [hov,setHov]=useState(null);
  const totalVal=INVEST_PORTFOLIO.reduce((a,s)=>a+s.qty*s.cur,0);
  const totalCost=INVEST_PORTFOLIO.reduce((a,s)=>a+s.qty*s.buy,0);
  const totalGain=totalVal-totalCost;
  const totalPct=(totalGain/totalCost)*100;
  return(
    <div className="fu" style={{display:"flex",flexDirection:"column",gap:18}}>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:14}}>
        {[{l:"Portfolio Value",v:fmt(totalVal),icon:"coins",c:T.em,up:true},{l:"Total Gain/Loss",v:fmt(totalGain),icon:"tUp",c:totalGain>=0?T.em:T.red,up:totalGain>=0},{l:"Return Rate",v:fmtPct(totalPct),icon:"percent",c:totalPct>=0?T.em:T.red,up:totalPct>=0}].map(k=>(
          <div key={k.l} className="ch" style={{background:"var(--card)",borderRadius:20,border:"1px solid var(--brd)",padding:"20px",boxShadow:"0 1px 3px rgba(15,23,42,.05)"}}>
            <div style={{width:44,height:44,borderRadius:13,background:k.c+"1a",display:"flex",alignItems:"center",justifyContent:"center",marginBottom:12}}><Ic n={k.icon} s={20} c={k.c}/></div>
            <div style={{fontSize:24,fontWeight:900,color:"var(--ink)",fontFamily:"var(--fd)",marginBottom:4}}>{k.v}</div>
            <div style={{fontSize:12,color:"var(--lite)"}}>{k.l}</div>
          </div>
        ))}
      </div>
      <div style={{background:"var(--card)",borderRadius:20,border:"1px solid var(--brd)",padding:"22px"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:18}}>
          <span style={{fontWeight:800,fontSize:17,color:"var(--ink)",fontFamily:"var(--fd)"}}>Holdings</span>
          <button className="bp" style={{fontSize:12,padding:"8px 16px"}}><Ic n="plus" s={13} c="white"/>Add Position</button>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"2fr 1fr 1fr 1fr 1fr",gap:0,marginBottom:8}}>
          {["Asset","Qty","Avg Cost","Current","Gain/Loss"].map(h=><span key={h} style={{fontSize:11,fontWeight:700,color:"var(--lite)",textTransform:"uppercase",letterSpacing:.8,padding:"0 0 10px"}}>{h}</span>)}
        </div>
        <div style={{height:1,background:"var(--brd)",marginBottom:4}}/>
        {INVEST_PORTFOLIO.map((s,i)=>{const val=s.qty*s.cur;const cost=s.qty*s.buy;const gain=val-cost;const pct=(gain/cost)*100;const isH=hov===i;return(
          <div key={s.sym} onMouseEnter={()=>setHov(i)} onMouseLeave={()=>setHov(null)} style={{display:"grid",gridTemplateColumns:"2fr 1fr 1fr 1fr 1fr",gap:0,padding:"13px 10px",borderRadius:12,cursor:"pointer",background:isH?"var(--brd2)":"transparent",transition:"background .15s",marginLeft:-10,marginRight:-10}}>
            <div style={{display:"flex",alignItems:"center",gap:10}}>
              <div style={{width:36,height:36,borderRadius:10,background:s.c+"1a",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:800,fontSize:12,color:s.c}}>{s.sym.slice(0,2)}</div>
              <div><div style={{fontSize:14,fontWeight:700,color:"var(--ink)"}}>{s.sym}</div><div style={{fontSize:11,color:"var(--lite)",marginTop:1}}>{s.name}</div></div>
            </div>
            <div style={{fontSize:14,fontWeight:600,color:"var(--ink)",display:"flex",alignItems:"center"}}>{s.qty}</div>
            <div style={{fontSize:14,color:"var(--mid)",display:"flex",alignItems:"center"}}>{fmt(s.buy)}</div>
            <div style={{fontSize:14,fontWeight:700,color:"var(--ink)",display:"flex",alignItems:"center"}}>{fmt(s.cur)}</div>
            <div style={{display:"flex",flexDirection:"column",justifyContent:"center"}}>
              <div style={{fontSize:14,fontWeight:700,color:gain>=0?T.em:T.red}}>{gain>=0?"+":""}{fmt(gain)}</div>
              <div style={{fontSize:11,color:gain>=0?T.em:T.red}}>{fmtPct(pct)}</div>
            </div>
          </div>
        );})}
      </div>
    </div>
  );
}

// ── Cards Page ────────────────────────────────────────────────────────────────

export default PageInvestments;
