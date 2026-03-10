import React, { useState, useEffect, useRef } from "react";
import Ic from "../components/Icon";
import { T, fmt } from "../data/constants";
import { Modal, ModalRow, Spin, StatusBadge, Toggle } from "../components/UI";

function ModalPayBill({open,onClose,onOk,bill}){
  const [step,setStep]=useState(1);const [loading,setLoad]=useState(false);
  if(!bill)return null;
  const pay=()=>{setLoad(true);setTimeout(()=>{setLoad(false);setStep(2);},1400);};
  return(
    <Modal open={open} onClose={()=>{onClose();setStep(1);}} title={step===2?"Payment Confirmed ✓":`Pay ${bill.name}`}>
      {step===1?<div style={{display:"flex",flexDirection:"column",gap:16}}>
        <div style={{textAlign:"center",padding:"16px 0 8px"}}>
          <div style={{width:64,height:64,borderRadius:18,background:bill.c+"1a",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 14px"}}><Ic n={bill.icon} s={28} c={bill.c}/></div>
          <div style={{fontSize:13,color:"var(--mid)"}}>{bill.name}</div>
          <div style={{fontSize:34,fontWeight:900,color:"var(--ink)",fontFamily:"var(--fd)",marginTop:4}}>{fmt(bill.amt)}</div>
          <div style={{fontSize:12,color:"var(--lite)",marginTop:4}}>Due: {bill.due}</div>
        </div>
        <div style={{height:1,background:"var(--brd)"}}/>
        <ModalRow k="Payment Method" v="Bankas • ****2579"/><ModalRow k="Processing Fee" v="$0.00"/><ModalRow k="Total" v={fmt(bill.amt)} last/>
        <div style={{display:"flex",gap:10}}><button className="bg2" style={{flex:1}} onClick={onClose}>Cancel</button><button className="bp" style={{flex:2,justifyContent:"center"}} onClick={pay} disabled={loading}>{loading?<Spin/>:`Pay ${fmt(bill.amt)}`}</button></div>
      </div>:
      <div style={{textAlign:"center",padding:"12px 0"}}>
        <div style={{width:76,height:76,borderRadius:"50%",background:T.emL,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 18px"}}><Ic n="okC" s={38} c={T.em}/></div>
        <div style={{fontSize:22,fontWeight:800,color:"var(--ink)",fontFamily:"var(--fd)",marginBottom:8}}>Bill Paid!</div>
        <div style={{fontSize:14,color:"var(--mid)",marginBottom:24}}>{bill.name} — {fmt(bill.amt)} paid successfully</div>
        <button className="bp" style={{width:"100%",justifyContent:"center"}} onClick={()=>{onOk(`Paid ${bill.name} — ${fmt(bill.amt)}`);onClose();setStep(1);}}>Done</button>
      </div>}
    </Modal>
  );
}

// ── Add Card ──────────────────────────────────────────────────────────────────

export default ModalPayBill;
