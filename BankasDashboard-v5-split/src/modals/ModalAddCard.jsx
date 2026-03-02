import React, { useState, useEffect, useRef } from "react";
import Ic from "../components/Icon";
import { T } from "../data/constants";
import { Modal, ModalRow, Spin, StatusBadge, Toggle } from "../components/UI";

function ModalAddCard({open,onClose,onOk}){
  const [form,setForm]=useState({number:"",name:"",exp:"",cvv:""});const [show,setShow]=useState(false);
  const upd=(k,v)=>setForm(f=>({...f,[k]:v}));
  const valid=form.number.length===19&&form.name&&form.exp.length===5&&form.cvv.length>=3;
  const fmtCard=v=>v.replace(/\D/g,"").slice(0,16).replace(/(.{4})/g,"$1 ").trim();
  const fmtExp=v=>v.replace(/\D/g,"").slice(0,4).replace(/(\d{2})(\d)/,"$1/$2");
  const brand=form.number.startsWith("4")?"VISA":form.number.startsWith("5")?"MASTERCARD":form.number.startsWith("3")?"AMEX":"CARD";
  return(
    <Modal open={open} onClose={onClose} title="Add New Card">
      <div style={{borderRadius:18,padding:"20px 22px",marginBottom:18,position:"relative",overflow:"hidden",background:"linear-gradient(135deg,#334155,#1e293b)",minHeight:130}}>
        <div style={{position:"absolute",top:-30,right:-30,width:120,height:120,borderRadius:"50%",background:"rgba(255,255,255,.06)"}}/>
        <div style={{position:"absolute",bottom:-40,left:-20,width:130,height:130,borderRadius:"50%",background:"rgba(255,255,255,.04)"}}/>
        <div style={{position:"relative",zIndex:2}}>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:16}}><span style={{color:"rgba(255,255,255,.5)",fontSize:11,textTransform:"uppercase",letterSpacing:1}}>New Card</span><span style={{color:"white",fontWeight:900,fontSize:15,letterSpacing:2,fontStyle:"italic"}}>{brand}</span></div>
          <div style={{color:"rgba(255,255,255,.85)",fontFamily:"monospace",letterSpacing:"0.16em",fontSize:14,marginBottom:14}}>{form.number||"**** **** **** ****"}</div>
          <div style={{display:"flex",justifyContent:"space-between"}}>
            <div><div style={{color:"rgba(255,255,255,.4)",fontSize:9,textTransform:"uppercase",letterSpacing:1}}>Card Holder</div><div style={{color:"white",fontWeight:700,fontSize:12}}>{form.name||"FULL NAME"}</div></div>
            <div style={{textAlign:"right"}}><div style={{color:"rgba(255,255,255,.4)",fontSize:9,textTransform:"uppercase",letterSpacing:1}}>Expires</div><div style={{color:"white",fontWeight:700,fontSize:12}}>{form.exp||"MM/YY"}</div></div>
          </div>
        </div>
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:13}}>
        <div><label style={{fontSize:11,fontWeight:700,color:"var(--mid)",textTransform:"uppercase",letterSpacing:.9,display:"block",marginBottom:7}}>Card Number</label><input className="if" style={{fontFamily:"monospace",letterSpacing:"0.1em"}} placeholder="0000 0000 0000 0000" value={form.number} maxLength={19} onChange={e=>upd("number",fmtCard(e.target.value))}/></div>
        <div><label style={{fontSize:11,fontWeight:700,color:"var(--mid)",textTransform:"uppercase",letterSpacing:.9,display:"block",marginBottom:7}}>Cardholder Name</label><input className="if" placeholder="Full name on card" value={form.name} onChange={e=>upd("name",e.target.value.toUpperCase())}/></div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
          <div><label style={{fontSize:11,fontWeight:700,color:"var(--mid)",textTransform:"uppercase",letterSpacing:.9,display:"block",marginBottom:7}}>Expiry</label><input className="if" placeholder="MM/YY" value={form.exp} maxLength={5} onChange={e=>upd("exp",fmtExp(e.target.value))}/></div>
          <div><label style={{fontSize:11,fontWeight:700,color:"var(--mid)",textTransform:"uppercase",letterSpacing:.9,display:"block",marginBottom:7}}>CVV</label>
            <div style={{position:"relative"}}><input className="if" style={{paddingRight:40,fontFamily:"monospace",letterSpacing:"0.2em"}} placeholder="•••" type={show?"text":"password"} value={form.cvv} maxLength={4} onChange={e=>upd("cvv",e.target.value.replace(/\D/g,""))}/><button onClick={()=>setShow(!show)} style={{position:"absolute",right:12,top:"50%",transform:"translateY(-50%)"}}><Ic n={show?"eyeO":"eye"} s={15} c="var(--lite)"/></button></div>
          </div>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:8,padding:"10px 14px",background:"var(--brd2)",borderRadius:12}}><Ic n="shield" s={15} c={T.em}/><span style={{fontSize:12,color:"var(--mid)"}}>Secured with 256-bit SSL encryption</span></div>
        <div style={{display:"flex",gap:10}}><button className="bg2" style={{flex:1}} onClick={onClose}>Cancel</button><button className="bp" style={{flex:2,justifyContent:"center"}} disabled={!valid} onClick={()=>{onOk("New card added successfully");onClose();}}>Add Card</button></div>
      </div>
    </Modal>
  );
}

// ── Transaction Detail ────────────────────────────────────────────────────────

export default ModalAddCard;
