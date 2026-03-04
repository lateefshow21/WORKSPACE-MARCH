import React, { useState, useEffect, useRef } from "react";
import Ic from "../components/Icon";
import { T } from "../data/constants";
import { Modal, ModalRow, Spin, StatusBadge, Toggle } from "../components/UI";

function ModalVirtual({open,onClose,onOk}){
  const[step,setStep]=useState(1);const[limit,setLimit]=useState("100");const[exp,setExp]=useState("24h");const[card,setCard]=useState(null);
  useEffect(()=>{if(step===2&&!card)setCard({num:`4532 ${Math.floor(1000+Math.random()*9000)} ${Math.floor(1000+Math.random()*9000)} ${Math.floor(1000+Math.random()*9000)}`,cvv:String(Math.floor(100+Math.random()*900))});},[step]);
  return(<Modal open={open} onClose={()=>{onClose();setStep(1);setCard(null);}} title="Virtual Card Generator">
    {step===1&&<div style={{display:"flex",flexDirection:"column",gap:16}}>
      <div style={{background:"var(--brd2)",borderRadius:14,padding:"14px 16px",display:"flex",gap:12,alignItems:"center"}}><Ic n="shield" s={22} c="var(--em)"/><div><div style={{fontSize:14,fontWeight:700,color:"var(--ink)"}}>One-Time Virtual Card</div><div style={{fontSize:12,color:"var(--lite)",marginTop:2}}>Protects your real card for online purchases.</div></div></div>
      <div><label style={{fontSize:11,fontWeight:700,color:"var(--mid)",textTransform:"uppercase",letterSpacing:.9,display:"block",marginBottom:8}}>Spending Limit</label><div style={{position:"relative"}}><span style={{position:"absolute",left:14,top:"50%",transform:"translateY(-50%)",fontSize:18,fontWeight:800,color:"var(--em)"}}>$</span><input className="input-field" style={{paddingLeft:32,fontSize:20,fontWeight:800}} type="number" value={limit} onChange={e=>setLimit(e.target.value)}/></div></div>
      <div><label style={{fontSize:11,fontWeight:700,color:"var(--mid)",textTransform:"uppercase",letterSpacing:.9,display:"block",marginBottom:8}}>Validity</label><div className="seg-control">{[["24h","24h"],["7d","7 Days"],["30d","30 Days"],["once","Single Use"]].map(([v,l])=><button key={v} className={`seg-btn${exp===v?" active":""}`} style={{flex:1,fontSize:12}} onClick={()=>setExp(v)}>{l}</button>)}</div></div>
      <div style={{display:"flex",gap:10}}><button className="btn-ghost" style={{flex:1}} onClick={onClose}>Cancel</button><button className="btn-primary" style={{flex:2}} onClick={()=>setStep(2)}>Generate Card</button></div>
    </div>}
    {step===2&&card&&<div style={{display:"flex",flexDirection:"column",gap:16}}>
      <div style={{borderRadius:20,padding:"22px",background:"linear-gradient(135deg,#0f172a,#1e293b)",position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",top:-20,right:-20,width:110,height:110,borderRadius:"50%",background:"rgba(255,255,255,.05)"}}/>
        <div style={{position:"relative",zIndex:2}}>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:20}}><span style={{color:"rgba(255,255,255,.5)",fontSize:11,letterSpacing:1}}>VIRTUAL ONE-TIME</span><span style={{color:"white",fontWeight:900,fontSize:14,fontStyle:"italic"}}>VISA</span></div>
          <div style={{fontFamily:"monospace",color:"rgba(255,255,255,.9)",letterSpacing:"0.18em",fontSize:14,marginBottom:18}}>{card.num}</div>
          <div style={{display:"flex",justifyContent:"space-between"}}><div><div style={{color:"rgba(255,255,255,.4)",fontSize:9,textTransform:"uppercase",letterSpacing:1}}>Limit</div><div style={{color:"white",fontWeight:700,fontSize:12}}>${parseFloat(limit).toFixed(2)}</div></div><div><div style={{color:"rgba(255,255,255,.4)",fontSize:9,textTransform:"uppercase",letterSpacing:1}}>CVV</div><div style={{color:"white",fontWeight:700,fontSize:12}}>{card.cvv}</div></div></div>
        </div>
      </div>
      <button className="btn-ghost" style={{width:"100%",justifyContent:"center"}} onClick={()=>navigator.clipboard?.writeText(card.num.replace(/\s/g,""))}><Ic n="copy" s={14} c="var(--mid)"/>Copy Card Number</button>
      <button className="btn-primary" style={{width:"100%"}} onClick={()=>{onOk("Virtual card generated");onClose();setStep(1);setCard(null);}}>Done</button>
    </div>}
  </Modal>);
}


export default ModalVirtual;
