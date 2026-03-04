import React, { useState, useEffect, useRef } from "react";
import Ic from "../components/Icon";
import { T, fmt } from "../data/constants";
import { Modal, ModalRow, Spin, StatusBadge, Toggle } from "../components/UI";

function ModalTxnDetail({open,onClose,txn}){
  const [copied,setCopied]=useState(false);
  if(!txn)return null;
  const isC=txn.amt>0;
  const ref=`TXN-${String(txn.id).padStart(8,"0")}`;
  return(
    <Modal open={open} onClose={onClose} title="Transaction Details">
      <div style={{textAlign:"center",padding:"8px 0 20px"}}>
        <div style={{width:64,height:64,borderRadius:18,background:isC?T.emL:T.redL,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 12px"}}><Ic n={txn.icon} s={28} c={isC?T.em:T.red}/></div>
        <div style={{fontSize:30,fontWeight:900,color:isC?T.em:T.red,fontFamily:"var(--fd)"}}>{isC?"+":""}{fmt(Math.abs(txn.amt))}</div>
        <div style={{fontSize:14,color:"var(--mid)",marginTop:4}}>{txn.label}</div>
      </div>
      <div style={{height:1,background:"var(--brd)",marginBottom:16}}/>
      {[["Category",txn.cat],["Date",txn.date],["Status",<StatusBadge s={txn.status}/>],["Type",txn.type==="credit"?"Incoming":"Outgoing"],["Reference",ref],["Account","Bankas • ****2579"]].map(([k,v],i,a)=><ModalRow key={k} k={k} v={v} last={i===a.length-1}/>)}
      <div style={{marginTop:18,display:"flex",gap:10}}>
        <button className="bg2" style={{flex:1,justifyContent:"center"}}><Ic n="dl" s={14} c="var(--mid)"/>Export</button>
        <button className="bg2" style={{flex:1,justifyContent:"center"}} onClick={()=>{setCopied(true);setTimeout(()=>setCopied(false),1800);}}>
          <Ic n={copied?"okC":"copy"} s={14} c={copied?T.em:"var(--mid)"}/>{copied?"Copied!":"Copy ID"}
        </button>
      </div>
    </Modal>
  );
}

// ── Currency Converter ────────────────────────────────────────────────────────

export default ModalTxnDetail;
