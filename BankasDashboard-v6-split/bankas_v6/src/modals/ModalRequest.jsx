import React, { useState, useEffect, useRef } from "react";
import Ic from "../components/Icon";
import { T, fmt } from "../data/constants";
import { Modal, ModalRow, Spin, StatusBadge, Toggle } from "../components/UI";

function ModalRequest({open,onClose,onOk}){
  const [amt,setAmt]=useState("");const [from,setFrom]=useState("");const [msg,setMsg]=useState("");const [done,setDone]=useState(false);
  const submit=()=>{if(!amt||!from)return;setDone(true);};
  return(
    <Modal open={open} onClose={()=>{onClose();setDone(false);setAmt("");setFrom("");setMsg("");}} title={done?"Request Sent 📩":"Request Money"}>
      {!done?<div style={{display:"flex",flexDirection:"column",gap:14}}>
        <div><label style={{fontSize:11,fontWeight:700,color:"var(--mid)",textTransform:"uppercase",letterSpacing:.9,display:"block",marginBottom:7}}>Request From</label><input className="if" placeholder="Name or @handle" value={from} onChange={e=>setFrom(e.target.value)}/></div>
        <div><label style={{fontSize:11,fontWeight:700,color:"var(--mid)",textTransform:"uppercase",letterSpacing:.9,display:"block",marginBottom:7}}>Amount (USD)</label>
          <div style={{position:"relative"}}><span style={{position:"absolute",left:14,top:"50%",transform:"translateY(-50%)",fontSize:20,fontWeight:800,color:T.em}}>$</span><input className="if" style={{paddingLeft:34,fontSize:24,fontWeight:800}} type="number" placeholder="0.00" value={amt} onChange={e=>setAmt(e.target.value)}/></div>
        </div>
        <div><label style={{fontSize:11,fontWeight:700,color:"var(--mid)",textTransform:"uppercase",letterSpacing:.9,display:"block",marginBottom:7}}>Message (optional)</label><textarea className="if" style={{resize:"none",height:72,fontFamily:"var(--fb)"}} placeholder="Reason for request…" value={msg} onChange={e=>setMsg(e.target.value)}/></div>
        <div style={{padding:"10px 14px",background:"var(--brd2)",borderRadius:12,fontSize:12,color:"var(--mid)"}}>A payment link will be sent to the recipient's Bankas account or email.</div>
        <div style={{display:"flex",gap:10}}><button className="bg2" style={{flex:1}} onClick={onClose}>Cancel</button><button className="bp" style={{flex:2,justifyContent:"center"}} disabled={!amt||!from} onClick={submit}>Send Request</button></div>
      </div>:
      <div style={{textAlign:"center",padding:"12px 0"}}>
        <div style={{width:76,height:76,borderRadius:"50%",background:T.bluL,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 18px"}}><Ic n="msg" s={34} c={T.blu}/></div>
        <div style={{fontSize:22,fontWeight:800,color:"var(--ink)",fontFamily:"var(--fd)",marginBottom:8}}>Request Sent!</div>
        <div style={{fontSize:14,color:"var(--mid)",marginBottom:24}}>A request for {fmt(parseFloat(amt))} was sent to {from}</div>
        <button className="bp" style={{width:"100%",justifyContent:"center"}} onClick={()=>{onOk(`Requested ${fmt(parseFloat(amt))} from ${from}`);onClose();setDone(false);setAmt("");setFrom("");setMsg("");}}>Done</button>
      </div>}
    </Modal>
  );
}

// ── Pay Bill ──────────────────────────────────────────────────────────────────

export default ModalRequest;
