import React, { useState } from "react";
import { T, CURRENCIES } from "../data/constants";
import { Modal } from "../components/UI";

function ModalFX({open,onClose}){
  const [from,setFrom]=useState("USD");const [to,setTo]=useState("EUR");const [amt,setAmt]=useState("1000");
  const rate=CURRENCIES[to]/CURRENCIES[from];
  const result=(parseFloat(amt)||0)*rate;
  const swap=()=>{setFrom(to);setTo(from);};
  return(
    <Modal open={open} onClose={onClose} title="Currency Converter">
      <div style={{display:"flex",flexDirection:"column",gap:16}}>
        <div style={{background:"var(--brd2)",borderRadius:16,padding:20}}>
          <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:14}}>
            <div style={{flex:1}}>
              <div style={{fontSize:11,fontWeight:700,color:"var(--mid)",textTransform:"uppercase",letterSpacing:.9,marginBottom:6}}>From</div>
              <select value={from} onChange={e=>setFrom(e.target.value)} style={{width:"100%",marginBottom:8}}>{Object.keys(CURRENCIES).map(c=><option key={c}>{c}</option>)}</select>
              <input className="if" type="number" value={amt} onChange={e=>setAmt(e.target.value)} style={{fontWeight:700,fontSize:18}}/>
            </div>
            <button onClick={swap} style={{width:40,height:40,borderRadius:"50%",border:"1.5px solid var(--brd)",background:"var(--card)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,transition:"all .2s",cursor:"pointer"}} onMouseEnter={e=>{e.currentTarget.style.background=T.emL;e.currentTarget.style.borderColor=T.em;}} onMouseLeave={e=>{e.currentTarget.style.background="var(--card)";e.currentTarget.style.borderColor="var(--brd)";}}>
              <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="var(--ink3)" strokeWidth={2} strokeLinecap="round"><path d="M7 16V4m0 0L3 8m4-4 4 4M17 8v12m0 0 4-4m-4 4-4-4"/></svg>
            </button>
            <div style={{flex:1}}>
              <div style={{fontSize:11,fontWeight:700,color:"var(--mid)",textTransform:"uppercase",letterSpacing:.9,marginBottom:6}}>To</div>
              <select value={to} onChange={e=>setTo(e.target.value)} style={{width:"100%",marginBottom:8}}>{Object.keys(CURRENCIES).map(c=><option key={c}>{c}</option>)}</select>
              <div style={{padding:"10px 14px",border:"1.5px solid var(--brd)",borderRadius:12,fontSize:18,fontWeight:800,color:T.em,background:"var(--card)"}}>{result.toLocaleString("en-US",{maximumFractionDigits:2})}</div>
            </div>
          </div>
          <div style={{textAlign:"center",padding:"10px 0 0",borderTop:"1px solid var(--brd)"}}>
            <span style={{fontSize:13,color:"var(--mid)"}}>1 {from} = <strong style={{color:"var(--ink)"}}>{rate.toFixed(4)} {to}</strong></span>
          </div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8}}>
          {Object.entries(CURRENCIES).slice(0,6).map(([k,v])=>(
            <div key={k} style={{padding:"10px",background:"var(--brd2)",borderRadius:12,textAlign:"center"}}>
              <div style={{fontSize:11,fontWeight:700,color:"var(--mid)"}}>{k}</div>
              <div style={{fontSize:13,fontWeight:700,color:"var(--ink)",marginTop:2}}>{(v).toFixed(2)}</div>
            </div>
          ))}
        </div>
        <button className="bp" style={{width:"100%",justifyContent:"center"}} onClick={onClose}>Done</button>
      </div>
    </Modal>
  );
}

// ── PIN / Security ────────────────────────────────────────────────────────────

export default ModalFX;
