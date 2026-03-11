import React, { useState, useEffect, useRef } from "react";
import Ic from "../components/Icon";
import { T, fmt } from "../data/constants";
import { Modal, ModalRow, Spin, StatusBadge, Toggle } from "../components/UI";

function ModalTopUp({open,onClose,onOk}){
  const [step,setStep]=useState(1);const [amt,setAmt]=useState("");const [method,setMeth]=useState("bank");const [loading,setLoad]=useState(false);
  const PRESETS=[50,100,250,500,1000,2500];
  const confirm=()=>{setLoad(true);setTimeout(()=>{setLoad(false);setStep(3);},1600);};
  const done=()=>{onOk(`${fmt(parseFloat(amt))} added to your account`);onClose();setStep(1);setAmt("");};
  return(
    <Modal open={open} onClose={onClose} title={step===3?"Top Up Complete 🎉":"Top Up Account"}>
      {step===1&&<div style={{display:"flex",flexDirection:"column",gap:16}}>
        <div>
          <label style={{fontSize:11,fontWeight:700,color:"var(--mid)",textTransform:"uppercase",letterSpacing:.9,display:"block",marginBottom:8}}>Amount (USD)</label>
          <div style={{position:"relative"}}>
            <span style={{position:"absolute",left:14,top:"50%",transform:"translateY(-50%)",fontSize:20,fontWeight:800,color:T.em}}>$</span>
            <input className="if" style={{paddingLeft:34,fontSize:24,fontWeight:800,color:"var(--ink)"}} type="number" placeholder="0.00" value={amt} onChange={e=>setAmt(e.target.value)}/>
          </div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8}}>
          {PRESETS.map(p=><button key={p} onClick={()=>setAmt(String(p))} style={{padding:"9px 0",borderRadius:11,border:`1.5px solid ${amt==p?T.em:"var(--brd)"}`,background:amt==p?T.emL:"var(--card)",color:amt==p?T.em7:"var(--mid)",fontSize:13,fontWeight:700,transition:"all .15s",cursor:"pointer"}}>${p}</button>)}
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:8}}>
          {[{v:"bank",l:"Bank Transfer",sub:"2-3 business days",icon:"bank"},{v:"card",l:"Debit Card",sub:"Instant",icon:"card2"},{v:"crypto",l:"Cryptocurrency",sub:"~15 min",icon:"coins"}].map(m=>(
            <button key={m.v} onClick={()=>setMeth(m.v)} style={{display:"flex",alignItems:"center",gap:12,padding:"12px 14px",borderRadius:14,border:`1.5px solid ${method===m.v?T.em:"var(--brd)"}`,background:method===m.v?T.emL:"var(--card)",textAlign:"left",cursor:"pointer",transition:"all .15s"}}>
              <div style={{width:38,height:38,borderRadius:11,background:method===m.v?T.em:"var(--brd2)",display:"flex",alignItems:"center",justifyContent:"center"}}><Ic n={m.icon} s={17} c={method===m.v?"white":"var(--mid)"}/></div>
              <div style={{flex:1}}><div style={{fontSize:14,fontWeight:600,color:method===m.v?T.em7:"var(--ink)"}}>{m.l}</div><div style={{fontSize:11,color:"var(--lite)",marginTop:1}}>{m.sub}</div></div>
              {method===m.v&&<Ic n="okC" s={17} c={T.em}/>}
            </button>
          ))}
        </div>
        <div style={{display:"flex",gap:10}}><button className="bg2" style={{flex:1}} onClick={onClose}>Cancel</button><button className="bp" style={{flex:2}} disabled={!amt||parseFloat(amt)<=0} onClick={()=>setStep(2)}>Continue →</button></div>
      </div>}
      {step===2&&<div style={{display:"flex",flexDirection:"column",gap:14}}>
        <div style={{background:"var(--brd2)",borderRadius:16,padding:"18px 20px",textAlign:"center"}}>
          <div style={{fontSize:13,color:"var(--mid)",marginBottom:4}}>Adding to Bankas Account</div>
          <div style={{fontSize:36,fontWeight:900,color:T.em,fontFamily:"var(--fd)"}}>{fmt(parseFloat(amt)||0)}</div>
          <div style={{fontSize:12,color:"var(--lite)",marginTop:4}}>via {method==="bank"?"Bank Transfer":method==="card"?"Debit Card":"Crypto"}</div>
        </div>
        <ModalRow k="To" v="Richard Azet • Bankas"/>
        <ModalRow k="Fee" v="$0.00 (Free)"/>
        <ModalRow k="Estimated" v="Instant" last/>
        <div style={{padding:"12px 16px",background:T.emL,borderRadius:12,display:"flex",gap:8,alignItems:"center"}}><Ic n="shield" s={15} c={T.em}/><span style={{fontSize:12,color:T.em7}}>This transaction is protected by 256-bit SSL</span></div>
        <div style={{display:"flex",gap:10}}><button className="bg2" style={{flex:1}} onClick={()=>setStep(1)}>← Back</button><button className="bp" style={{flex:2,justifyContent:"center"}} onClick={confirm} disabled={loading}>{loading?<Spin/>:"Confirm Top Up"}</button></div>
      </div>}
      {step===3&&<div style={{textAlign:"center",padding:"12px 0"}}>
        <div style={{width:76,height:76,borderRadius:"50%",background:T.emL,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 18px"}}><Ic n="okC" s={38} c={T.em}/></div>
        <div style={{fontSize:22,fontWeight:800,color:"var(--ink)",fontFamily:"var(--fd)",marginBottom:8}}>Top Up Successful!</div>
        <div style={{fontSize:14,color:"var(--mid)",marginBottom:24}}>{fmt(parseFloat(amt))} has been added to your account</div>
        <button className="bp" style={{width:"100%",justifyContent:"center"}} onClick={done}>Done</button>
      </div>}
    </Modal>
  );
}

// ── Transfer ──────────────────────────────────────────────────────────────────

export default ModalTopUp;
