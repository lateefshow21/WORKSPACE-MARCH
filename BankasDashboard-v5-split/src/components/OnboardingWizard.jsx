import React, { useState } from "react";
import Ic from "./Icon";

function OnboardingWizard({open,onClose}){
  const[step,setStep]=useState(0);
  const STEPS=[
    {title:"Welcome to Bankas",sub:"Your all-in-one smart banking platform",icon:"zap",body:"Get a real-time view of your entire financial life — spending, savings, investments, cards, and more — in one beautiful interface."},
    {title:"Track Every Transaction",sub:"Know where every dollar goes",icon:"transfer",body:"Every payment, income, and transfer is automatically categorized. Set filters, search instantly, and export any date range."},
    {title:"Set Smart Savings Goals",sub:"Turn dreams into savings plans",icon:"target",body:"Create goals for vacations, gadgets, or emergency funds. Watch animated progress bars fill up as you save."},
    {title:"Manage All Your Cards",sub:"All cards in one secure place",icon:"card",body:"Add cards, freeze or unfreeze instantly, generate one-time virtual cards for online purchases, and set spending limits."},
    {title:"You Are All Set!",sub:"Start exploring your dashboard",icon:"award",body:"Press Ctrl+K to open the command palette and search anything instantly. Use the floating + button for quick actions anytime."},
  ];
  const s=STEPS[step];
  if(!open)return null;
  return(<div className="mo" style={{zIndex:1500}}>
    <div className="mb" style={{maxWidth:500,textAlign:"center"}} onClick={e=>e.stopPropagation()}>
      <div style={{padding:"36px 36px 0"}}>
        <div style={{display:"flex",gap:6,justifyContent:"center",marginBottom:32}}>{STEPS.map((_,i)=><div key={i} style={{height:4,borderRadius:4,background:i<=step?"var(--em)":"var(--brd2)",flex:i===step?2:1,transition:"all .35s"}}/>)}</div>
        <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:16,paddingBottom:8}}>
          <div style={{width:80,height:80,borderRadius:24,background:"var(--emL)",display:"flex",alignItems:"center",justifyContent:"center"}}><Ic n={s.icon} s={38} c="var(--em)"/></div>
          <div><div style={{fontSize:22,fontWeight:800,fontFamily:"var(--fd)",color:"var(--ink)",marginBottom:6}}>{s.title}</div><div style={{fontSize:13,color:"var(--lite)",marginBottom:14}}>{s.sub}</div><div style={{fontSize:14,color:"var(--mid)",lineHeight:1.75,maxWidth:380,margin:"0 auto"}}>{s.body}</div></div>
        </div>
      </div>
      <div style={{display:"flex",gap:10,padding:"24px 36px 32px",justifyContent:"center"}}>
        {step>0&&<button className="btn-ghost" onClick={()=>setStep(p=>p-1)}>Back</button>}
        <button className="btn-primary" style={{flex:1,maxWidth:200}} onClick={()=>step<STEPS.length-1?setStep(p=>p+1):(onClose(),setStep(0))}>{step<STEPS.length-1?"Continue":"Start Banking!"}</button>
      </div>
    </div>
  </div>);
}



export default OnboardingWizard;
