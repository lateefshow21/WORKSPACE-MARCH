import React, { useState, useEffect, useRef } from "react";
import Ic from "../components/Icon";
import { T } from "../data/constants";
import { Modal, ModalRow, Spin, StatusBadge, Toggle } from "../components/UI";

function ModalSplit({open,onClose,onOk}){
  const PEOPLE=[{n:"Yanuel Erik",av:"YE",c:T.em},{n:"Maria Santos",av:"MS",c:T.blue},{n:"James Wilson",av:"JW",c:T.amber},{n:"Alex Obi",av:"AO",c:T.violet}];
  const[sel,setSel]=useState([]);const[total,setTotal]=useState("");const[done,setDone]=useState(false);
  const toggle=n=>setSel(s=>s.includes(n)?s.filter(x=>x!==n):[...s,n]);
  const per=sel.length?parseFloat(total||0)/sel.length:0;
  const reset=()=>{setDone(false);setSel([]);setTotal("");};
  return(<Modal open={open} onClose={()=>{onClose();reset();}} title={done?"Split Sent":"Split Payment"} wide>
    {!done?<div style={{display:"flex",flexDirection:"column",gap:16}}>
      <div style={{position:"relative"}}><span style={{position:"absolute",left:14,top:"50%",transform:"translateY(-50%)",fontSize:20,fontWeight:800,color:"var(--em)"}}>$</span><input className="input-field" style={{paddingLeft:34,fontSize:22,fontWeight:800}} type="number" placeholder="Total bill amount" value={total} onChange={e=>setTotal(e.target.value)}/></div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8}}>{PEOPLE.map(p=>{const on=sel.includes(p.n);return(<button key={p.n} onClick={()=>toggle(p.n)} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:6,padding:"12px 8px",borderRadius:14,border:`1.5px solid ${on?"var(--em)":"var(--brd)"}`,background:on?"var(--emL)":"var(--card)",cursor:"pointer",transition:"all .15s"}}><div style={{width:42,height:42,borderRadius:"50%",background:p.c,color:"white",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700}}>{p.av}</div><span style={{fontSize:11,fontWeight:600,color:on?"var(--em7)":"var(--ink)"}}>{p.n.split(" ")[0]}</span></button>);})}</div>
      {sel.length>0&&total&&<div style={{background:"var(--brd2)",borderRadius:14,padding:"14px 16px",textAlign:"center"}}><div style={{fontSize:12,color:"var(--mid)",marginBottom:4}}>Each person owes</div><div style={{fontSize:28,fontWeight:900,color:"var(--em)",fontFamily:"var(--fd)"}}>${per.toFixed(2)}</div></div>}
      <div style={{display:"flex",gap:10}}><button className="btn-ghost" style={{flex:1}} onClick={onClose}>Cancel</button><button className="btn-primary" style={{flex:2}} disabled={!total||sel.length===0} onClick={()=>setDone(true)}>Send Split Requests</button></div>
    </div>:<div style={{textAlign:"center",padding:"16px 0"}}>
      <div style={{width:80,height:80,borderRadius:"50%",background:"var(--emL)",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 18px"}}><Ic n="users" s={38} c="var(--em)"/></div>
      <div style={{fontSize:22,fontWeight:800,fontFamily:"var(--fd)",color:"var(--ink)",marginBottom:8}}>Split Requests Sent!</div>
      <div style={{fontSize:14,color:"var(--mid)",marginBottom:24}}>Requests sent to {sel.join(", ")}</div>
      <button className="btn-primary" style={{width:"100%"}} onClick={()=>{onOk(`Split $${parseFloat(total).toFixed(2)} with ${sel.length} people`);onClose();reset();}}>Done</button>
    </div>}
  </Modal>);
}


export default ModalSplit;
