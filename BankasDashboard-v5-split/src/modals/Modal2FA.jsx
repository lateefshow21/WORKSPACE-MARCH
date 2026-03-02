import React, { useState, useEffect, useRef } from "react";
import Ic from "../components/Icon";
import { T } from "../data/constants";
import { Modal, ModalRow, Spin, StatusBadge, Toggle } from "../components/UI";

function Modal2FA({open,onClose,onOk}){
  const[step,setStep]=useState(1);const[otp,setOtp]=useState(["","","","","",""]);
  const refs=[useRef(),useRef(),useRef(),useRef(),useRef(),useRef()];
  const change=(i,v)=>{if(!/^\d?$/.test(v))return;const n=[...otp];n[i]=v;setOtp(n);if(v&&i<5)refs[i+1]?.current?.focus();};
  return(<Modal open={open} onClose={()=>{onClose();setStep(1);setOtp(["","","","","",""]);}} title="Setup Two-Factor Auth">
    {step===1&&<div style={{display:"flex",flexDirection:"column",gap:16,alignItems:"center"}}>
      <div style={{textAlign:"center",fontSize:14,color:"var(--mid)",lineHeight:1.7}}>Scan this QR code with Google Authenticator or any TOTP app.</div>
      <div style={{width:160,height:160,background:"var(--brd2)",borderRadius:16,display:"flex",alignItems:"center",justifyContent:"center",border:"1px solid var(--brd)",padding:14}}>
        <div style={{display:"grid",gridTemplateColumns:"repeat(9,15px)",gap:2}}>{[...Array(81)].map((_,i)=><div key={i} style={{width:15,height:15,borderRadius:2,background:Math.sin(i*7.3)>0.1?"var(--ink)":"transparent"}}/>)}</div>
      </div>
      <button className="btn-primary" style={{width:"100%"}} onClick={()=>setStep(2)}>I have scanned it</button>
    </div>}
    {step===2&&<div style={{display:"flex",flexDirection:"column",gap:20,alignItems:"center"}}>
      <div style={{textAlign:"center",fontSize:14,color:"var(--mid)"}}>Enter the 6-digit code from your authenticator app</div>
      <div style={{display:"flex",gap:8}}>{otp.map((v,i)=><input key={i} ref={refs[i]} maxLength={1} type="text" inputMode="numeric" value={v} onChange={e=>change(i,e.target.value)} style={{width:48,height:56,textAlign:"center",fontSize:22,fontWeight:800,border:`2px solid ${v?"var(--em)":"var(--brd)"}`,borderRadius:14,background:"var(--card)",color:"var(--ink)",fontFamily:"monospace"}}/>)}</div>
      <div style={{display:"flex",gap:10,width:"100%"}}><button className="btn-ghost" style={{flex:1}} onClick={()=>setStep(1)}>Back</button><button className="btn-primary" style={{flex:2}} onClick={()=>setStep(3)}>Verify Code</button></div>
    </div>}
    {step===3&&<div style={{textAlign:"center",padding:"16px 0"}}>
      <div style={{width:80,height:80,borderRadius:"50%",background:"var(--emL)",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 18px"}}><Ic n="shield" s={38} c="var(--em)"/></div>
      <div style={{fontSize:22,fontWeight:800,fontFamily:"var(--fd)",color:"var(--ink)",marginBottom:8}}>2FA Enabled!</div>
      <div style={{fontSize:14,color:"var(--mid)",marginBottom:24}}>Your account is now protected with two-factor authentication.</div>
      <button className="btn-primary" style={{width:"100%"}} onClick={()=>{onOk("2FA enabled");onClose();setStep(1);}}>Done</button>
    </div>}
  </Modal>);
}


export default Modal2FA;
