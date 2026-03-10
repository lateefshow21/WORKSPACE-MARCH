import React, { useState, useEffect, useRef } from "react";
import Ic from "../components/Icon";
import { T } from "../data/constants";
import { Modal, ModalRow, Spin, StatusBadge, Toggle } from "../components/UI";

function ModalPin({open,onClose,onOk}){
  const [pin,setPin]=useState(["","","","",""]);const [confirm,setConfirm]=useState(["","","","",""]);const [step,setStep]=useState(1);const [error,setErr]=useState("");
  const refs=[useRef(),useRef(),useRef(),useRef(),useRef()];
  const change=(i,v,arr,setArr)=>{if(!/^\d?$/.test(v))return;const n=[...arr];n[i]=v;setArr(n);if(v&&i<4)refs[i+1]?.current?.focus();};
  const PinRow=({arr,setArr,label})=>(
    <div><div style={{fontSize:12,fontWeight:700,color:"var(--mid)",textTransform:"uppercase",letterSpacing:.9,marginBottom:10,textAlign:"center"}}>{label}</div>
      <div style={{display:"flex",gap:10,justifyContent:"center"}}>
        {arr.map((v,i)=><input key={i} ref={refs[i]} maxLength={1} type="password" value={v} onChange={e=>change(i,e.target.value,arr,setArr)} style={{width:52,height:56,textAlign:"center",fontSize:20,fontWeight:800,border:`2px solid ${v?"var(--em)":"var(--brd)"}`,borderRadius:14,background:"var(--card)",color:"var(--ink)",transition:"border-color .2s",fontFamily:"monospace"}}/>)}
      </div>
    </div>
  );
  const submit=()=>{const p=pin.join("");const c=confirm.join("");if(p.length<5){setErr("Please enter all 5 digits");return;}if(p!==c){setErr("PINs do not match");return;}setErr("");onOk("PIN updated successfully");onClose();setPin(["","","","",""]);setConfirm(["","","","",""]);setStep(1);};
  return(
    <Modal open={open} onClose={onClose} title="Change PIN">
      <div style={{display:"flex",flexDirection:"column",gap:20}}>
        <div style={{textAlign:"center",padding:"8px 0"}}>
          <div style={{width:60,height:60,borderRadius:"50%",background:T.emL,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 12px"}}><Ic n="lock" s={28} c={T.em}/></div>
          <p style={{fontSize:13,color:"var(--mid)"}}>Your PIN keeps your account secure. Use a 5-digit code you can remember.</p>
        </div>
        <PinRow arr={pin} setArr={setPin} label="New PIN"/>
        <PinRow arr={confirm} setArr={setConfirm} label="Confirm PIN"/>
        {error&&<div style={{textAlign:"center",color:T.red,fontSize:13,fontWeight:600}}>{error}</div>}
        <div style={{display:"flex",gap:10}}><button className="bg2" style={{flex:1}} onClick={onClose}>Cancel</button><button className="bp" style={{flex:2,justifyContent:"center"}} onClick={submit}>Update PIN</button></div>
      </div>
    </Modal>
  );
}

// ── Statement Export ──────────────────────────────────────────────────────────

export default ModalPin;
