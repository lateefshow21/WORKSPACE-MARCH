import React from "react";
import { T, fmt } from "../data/constants";
import { KpiCardV4 } from "../components/Charts";
import { ModalRow } from "../components/UI";

function PageTax(){
  const income=149513;const deductions=12400;const taxable=income-deductions;const tax=taxable*0.22;
  return(<div style={{display:"flex",flexDirection:"column",gap:16}}>
    <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14}}>
      <KpiCardV4 icon="arDL" label="Gross Income" value={`$${income.toLocaleString()}`} color={T.em}/>
      <KpiCardV4 icon="minus" label="Deductions" value={`$${deductions.toLocaleString()}`} color={T.blue}/>
      <KpiCardV4 icon="percent" label="Taxable Income" value={`$${taxable.toLocaleString()}`} color={T.amber}/>
      <KpiCardV4 icon="tax" label="Est. Tax" value={`$${Math.round(tax).toLocaleString()}`} color={T.red}/>
    </div>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
      <div style={{background:"var(--card)",borderRadius:20,border:"1px solid var(--brd)",padding:"22px 24px"}}>
        <div style={{fontWeight:700,fontSize:15,color:"var(--ink)",fontFamily:"var(--fd)",marginBottom:16}}>Income Sources</div>
        {[["Salary",120000,T.em],["Freelance",18000,T.blue],["Dividends",7600,T.violet],["Interest",3913,T.amber]].map(([l,v,c])=><div key={l} style={{marginBottom:12}}><div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}><span style={{fontSize:13,color:"var(--ink)"}}>{l}</span><span style={{fontSize:13,fontWeight:700,color:"var(--ink)"}}>${v.toLocaleString()}</span></div><div className="progress-bar"><div className="progress-fill" style={{width:`${(v/income)*100}%`,background:c}}/></div></div>)}
      </div>
      <div style={{background:"var(--card)",borderRadius:20,border:"1px solid var(--brd)",padding:"22px 24px"}}>
        <div style={{fontWeight:700,fontSize:15,color:"var(--ink)",fontFamily:"var(--fd)",marginBottom:16}}>Tax Summary 2024</div>
        {[["Tax Year","2024"],["Filing Status","Single"],["Gross Income",`$${income.toLocaleString()}`],["Deductions",`$${deductions.toLocaleString()}`],["Taxable Income",`$${taxable.toLocaleString()}`],["Tax Rate","22%"],["Estimated Tax",`$${Math.round(tax).toLocaleString()}`],["Effective Rate",`${((tax/income)*100).toFixed(1)}%`]].map(([k,v],i,a)=><ModalRow key={k} k={k} v={v} last={i===a.length-1}/>)}
      </div>
    </div>
  </div>);
}



export default PageTax;
