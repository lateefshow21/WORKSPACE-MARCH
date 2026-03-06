import React from "react";
import { T } from "../data/constants";

function PageReports({onExport}){
  const months=["December 2023","November 2023","October 2023","September 2023","August 2023","July 2023"];
  const data=[{income:149513,expenses:41252,savings:108261},{income:155000,expenses:38900,savings:116100},{income:142000,expenses:44200,savings:97800},{income:148000,expenses:39700,savings:108300},{income:137000,expenses:42100,savings:94900},{income:145000,expenses:43800,savings:101200}];
  return(<div style={{display:"flex",flexDirection:"column",gap:16}}>
    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}><div style={{fontSize:14,color:"var(--mid)"}}>Monthly financial summaries</div><button className="btn-primary" onClick={onExport}>Export All</button></div>
    {months.map((m,i)=>{const d=data[i];const sr=(d.savings/d.income)*100;return(<div key={m} style={{background:"var(--card)",borderRadius:20,border:"1px solid var(--brd)",padding:"20px 24px"}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12}}><div style={{fontWeight:700,fontSize:15,color:"var(--ink)",fontFamily:"var(--fd)"}}>{m}</div><button className="btn-ghost" style={{padding:"6px 14px",fontSize:12}} onClick={onExport}>Download</button></div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10,marginBottom:12}}>{[["Income",`$${d.income.toLocaleString()}`,T.em],["Expenses",`$${d.expenses.toLocaleString()}`,T.red],["Savings",`$${d.savings.toLocaleString()}`,T.blue]].map(([l,v,c])=><div key={l} style={{textAlign:"center",padding:"10px",background:"var(--brd2)",borderRadius:12}}><div style={{fontSize:11,color:"var(--lite)",marginBottom:3}}>{l}</div><div style={{fontSize:13,fontWeight:800,color:c}}>{v}</div></div>)}</div>
      <div style={{display:"flex",alignItems:"center",gap:10}}><div className="progress-bar" style={{flex:1}}><div className="progress-fill" style={{width:`${sr.toFixed(0)}%`,background:T.em}}/></div><span style={{fontSize:11,fontWeight:700,color:T.em,flexShrink:0}}>Savings {sr.toFixed(0)}%</span></div>
    </div>);})}
  </div>);
}


export default PageReports;
