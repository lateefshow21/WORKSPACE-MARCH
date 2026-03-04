import React, { useState, useEffect, useRef } from "react";
import Ic from "../components/Icon";
import { T, fmt } from "../data/constants";
import { Modal, ModalRow, Spin, StatusBadge, Toggle } from "../components/UI";

function ModalTransfer({open,onClose,onOk}){
  const [step,setStep]=useState(1);const [recip,setRecip]=useState("");const [amt,setAmt]=useState("");const [note,setNote]=useState("");const [loading,setLoad]=useState(false);
  const CONTACTS=[{name:"Yanuel Erik",h:"@yanuel",av:"YE",c:T.em},{name:"Maria Santos",h:"@maria.s",av:"MS",c:T.blu},{name:"Yuliano Vidi",h:"@yvidi",av:"YV",c:T.vio},{name:"James Wilson",h:"@jwilson",av:"JW",c:T.amb},{name:"Alex Obi",h:"@alexobi",av:"AO",c:T.ros}];
  const found=CONTACTS.find(c=>c.h===recip||c.name===recip);
  const send=()=>{setLoad(true);setTimeout(()=>{setLoad(false);setStep(3);},1600);};
  return(
    <Modal open={open} onClose={onClose} title={step===3?"Transfer Sent 🚀":"Send Money"}>
      {step===1&&<div style={{display:"flex",flexDirection:"column",gap:14}}>
        <div>
          <div style={{fontSize:11,fontWeight:700,color:"var(--mid)",textTransform:"uppercase",letterSpacing:.9,marginBottom:10}}>Quick Send</div>
          <div style={{display:"flex",gap:10,overflowX:"auto",paddingBottom:4}}>
            {CONTACTS.map(c=><button key={c.h} onClick={()=>setRecip(c.h)} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:6,padding:"10px 12px",borderRadius:14,border:`1.5px solid ${recip===c.h?T.em:"var(--brd)"}`,background:recip===c.h?T.emL:"var(--card)",minWidth:72,cursor:"pointer",transition:"all .15s",flexShrink:0}}>
              <div style={{width:40,height:40,borderRadius:"50%",background:c.c,color:"white",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700,fontSize:13}}>{c.av}</div>
              <span style={{fontSize:11,fontWeight:600,color:recip===c.h?T.em7:"var(--ink)",whiteSpace:"nowrap"}}>{c.name.split(" ")[0]}</span>
            </button>)}
          </div>
        </div>
        <div>
          <label style={{fontSize:11,fontWeight:700,color:"var(--mid)",textTransform:"uppercase",letterSpacing:.9,display:"block",marginBottom:7}}>Or enter recipient</label>
          <input className="if" placeholder="Name, @handle or account number" value={recip} onChange={e=>setRecip(e.target.value)}/>
          {found&&<div style={{display:"flex",alignItems:"center",gap:10,marginTop:8,padding:"10px 14px",background:T.emL,borderRadius:12}}>
            <div style={{width:32,height:32,borderRadius:"50%",background:found.c,color:"white",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:700}}>{found.av}</div>
            <div><div style={{fontSize:13,fontWeight:700,color:T.em7}}>{found.name}</div><div style={{fontSize:11,color:"var(--lite)"}}>{found.h}</div></div>
            <Ic n="okC" s={16} c={T.em} st={{marginLeft:"auto"}}/>
          </div>}
        </div>
        <div>
          <label style={{fontSize:11,fontWeight:700,color:"var(--mid)",textTransform:"uppercase",letterSpacing:.9,display:"block",marginBottom:7}}>Amount (USD)</label>
          <div style={{position:"relative"}}><span style={{position:"absolute",left:14,top:"50%",transform:"translateY(-50%)",fontSize:20,fontWeight:800,color:T.em}}>$</span><input className="if" style={{paddingLeft:34,fontSize:24,fontWeight:800}} type="number" placeholder="0.00" value={amt} onChange={e=>setAmt(e.target.value)}/></div>
        </div>
        <div><label style={{fontSize:11,fontWeight:700,color:"var(--mid)",textTransform:"uppercase",letterSpacing:.9,display:"block",marginBottom:7}}>Note (optional)</label><input className="if" placeholder="What's this for?" value={note} onChange={e=>setNote(e.target.value)}/></div>
        <div style={{display:"flex",gap:10}}><button className="bg2" style={{flex:1}} onClick={onClose}>Cancel</button><button className="bp" style={{flex:2,justifyContent:"center"}} disabled={!recip||!amt||parseFloat(amt)<=0} onClick={()=>setStep(2)}>Review →</button></div>
      </div>}
      {step===2&&<div style={{display:"flex",flexDirection:"column",gap:14}}>
        <div style={{background:"var(--brd2)",borderRadius:16,padding:"20px",textAlign:"center"}}>
          {found&&<div style={{width:52,height:52,borderRadius:"50%",background:found.c,color:"white",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700,fontSize:18,margin:"0 auto 10px"}}>{found.av}</div>}
          <div style={{fontSize:13,color:"var(--mid)"}}>{found?found.name:recip}</div>
          <div style={{fontSize:32,fontWeight:900,color:"var(--ink)",fontFamily:"var(--fd)",marginTop:6}}>{fmt(parseFloat(amt)||0)}</div>
          {note&&<div style={{fontSize:12,color:"var(--lite)",marginTop:6,fontStyle:"italic"}}>"{note}"</div>}
        </div>
        <ModalRow k="From" v="Bankas • ****2579"/><ModalRow k="Fee" v="$0.00"/><ModalRow k="Arrival" v="Instant" last/>
        <div style={{display:"flex",gap:10}}><button className="bg2" style={{flex:1}} onClick={()=>setStep(1)}>← Back</button><button className="bp" style={{flex:2,justifyContent:"center",gap:7}} onClick={send} disabled={loading}>{loading?<Spin/>:<><Ic n="send" s={14} c="white"/>Send {fmt(parseFloat(amt)||0)}</>}</button></div>
      </div>}
      {step===3&&<div style={{textAlign:"center",padding:"12px 0"}}>
        <div style={{width:76,height:76,borderRadius:"50%",background:T.emL,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 18px"}}><Ic n="send" s={34} c={T.em}/></div>
        <div style={{fontSize:22,fontWeight:800,color:"var(--ink)",fontFamily:"var(--fd)",marginBottom:8}}>Transfer Sent!</div>
        <div style={{fontSize:14,color:"var(--mid)",marginBottom:24}}>{fmt(parseFloat(amt))} sent to {found?found.name:recip}</div>
        <button className="bp" style={{width:"100%",justifyContent:"center"}} onClick={()=>{onOk(`Sent ${fmt(parseFloat(amt))} to ${found?found.name:recip}`);onClose();setStep(1);setAmt("");setRecip("");setNote("");}}>Done</button>
      </div>}
    </Modal>
  );
}

// ── Request Money ─────────────────────────────────────────────────────────────

export default ModalTransfer;
