import React, { useState } from "react";
import Ic from "../components/Icon";

function PageHelp({onOk}){
  const[openFaq,setOpenFaq]=useState(null);const[form,setForm]=useState({subject:"",msg:""});const[sent,setSent]=useState(false);
  const faqs=[{q:"How do I add a new card?",a:"Go to Cards page and click Add New Card. Enter your card number, expiry date, and CVV to proceed."},{q:"How long do transfers take?",a:"Bankas-to-Bankas transfers are instant. Standard bank transfers take 1-3 business days."},{q:"Can I freeze a card?",a:"Yes! Go to Cards, select any card, and tap Freeze. The card locks instantly. You can unfreeze anytime from the same menu."},{q:"How is my data protected?",a:"We use 256-bit AES encryption, two-factor authentication, biometric login, and real-time fraud monitoring to keep your account safe."},{q:"How do I export statements?",a:"Click the download icon in the header or go to the Reports page. You can export as PDF, CSV, or Excel for any date range."},{q:"What is a Virtual Card?",a:"A virtual card is a temporary one-time card number for online purchases. It expires after the set time or spending limit is reached."}];
  const submit=()=>{if(!form.subject||!form.msg)return;setSent(true);setTimeout(()=>{onOk("Support ticket submitted!");setSent(false);setForm({subject:"",msg:""});},1500);};
  return(<div style={{display:"grid",gridTemplateColumns:"1fr 380px",gap:18,alignItems:"start"}}>
    <div style={{background:"var(--card)",borderRadius:20,border:"1px solid var(--brd)",padding:"22px 24px"}}>
      <div style={{fontWeight:700,fontSize:16,color:"var(--ink)",fontFamily:"var(--fd)",marginBottom:16}}>FAQ</div>
      {faqs.map((faq,i)=><div key={i} style={{borderBottom:i<faqs.length-1?"1px solid var(--brd2)":"none"}}>
        <button style={{width:"100%",display:"flex",alignItems:"center",justifyContent:"space-between",padding:"14px 0",background:"none",cursor:"pointer",textAlign:"left"}} onClick={()=>setOpenFaq(openFaq===i?null:i)}><span style={{fontSize:14,fontWeight:600,color:"var(--ink)",paddingRight:16}}>{faq.q}</span><Ic n={openFaq===i?"chevU":"chevD"} s={16} c="var(--mid)"/></button>
        <div style={{maxHeight:openFaq===i?"200px":"0",opacity:openFaq===i?1:0,overflow:"hidden",transition:"max-height .3s,opacity .3s"}}><div style={{fontSize:13,color:"var(--mid)",lineHeight:1.75,paddingBottom:14}}>{faq.a}</div></div>
      </div>)}
    </div>
    <div style={{background:"var(--card)",borderRadius:20,border:"1px solid var(--brd)",padding:"22px 24px"}}>
      <div style={{fontWeight:700,fontSize:15,color:"var(--ink)",fontFamily:"var(--fd)",marginBottom:16}}>Submit a Ticket</div>
      {!sent?<div style={{display:"flex",flexDirection:"column",gap:12}}><input className="input-field" placeholder="Subject" value={form.subject} onChange={e=>setForm(f=>({...f,subject:e.target.value}))}/><textarea className="input-field" style={{resize:"none",height:120,fontFamily:"inherit"}} placeholder="Describe your issue..." value={form.msg} onChange={e=>setForm(f=>({...f,msg:e.target.value}))}/><button className="btn-primary" style={{width:"100%"}} disabled={!form.subject||!form.msg} onClick={submit}>Submit Ticket</button></div>:<div style={{textAlign:"center",padding:"24px 0"}}><div style={{width:60,height:60,borderRadius:"50%",background:"var(--emL)",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 14px"}}><Ic n="okC" s={30} c="var(--em)"/></div><div style={{fontSize:15,fontWeight:700,color:"var(--ink)"}}>Ticket Submitted!</div><div style={{fontSize:13,color:"var(--mid)",marginTop:6}}>We will respond within 24 hours.</div></div>}
    </div>
  </div>);
}



export default PageHelp;
