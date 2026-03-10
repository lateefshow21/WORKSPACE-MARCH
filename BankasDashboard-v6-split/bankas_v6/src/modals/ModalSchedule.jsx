import React, { useState, useEffect, useRef } from "react";
import Ic from "../components/Icon";
import { T } from "../data/constants";
import { Modal, ModalRow, Spin, StatusBadge, Toggle } from "../components/UI";

function ModalSchedule({open,onClose,onOk}){
  const[recip,setRecip]=useState("");const[amt,setAmt]=useState("");const[date,setDate]=useState("");const[done,setDone]=useState(false);
  return(<Modal open={open} onClose={()=>{onClose();setDone(false);}} title={done?"Scheduled":"Schedule Transfer"}>
    {!done?<div style={{display:"flex",flexDirection:"column",gap:14}}>
      <input className="input-field" placeholder="Recipient @handle or name" value={recip} onChange={e=>setRecip(e.target.value)}/>
      <div style={{position:"relative"}}><span style={{position:"absolute",left:14,top:"50%",transform:"translateY(-50%)",fontSize:18,fontWeight:800,color:"var(--em)"}}>$</span><input className="input-field" style={{paddingLeft:32,fontSize:20,fontWeight:800}} type="number" placeholder="0.00" value={amt} onChange={e=>setAmt(e.target.value)}/></div>
      <input className="input-field" type="date" value={date} onChange={e=>setDate(e.target.value)} min={new Date().toISOString().split("T")[0]}/>
      <div style={{display:"flex",gap:10}}><button className="btn-ghost" style={{flex:1}} onClick={onClose}>Cancel</button><button className="btn-primary" style={{flex:2}} disabled={!recip||!amt||!date} onClick={()=>setDone(true)}>Schedule</button></div>
    </div>:<div style={{textAlign:"center",padding:"16px 0"}}>
      <div style={{width:80,height:80,borderRadius:"50%",background:"var(--emL)",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 18px"}}><Ic n="calendar" s={38} c="var(--em)"/></div>
      <div style={{fontSize:22,fontWeight:800,fontFamily:"var(--fd)",color:"var(--ink)",marginBottom:8}}>Transfer Scheduled!</div>
      <div style={{fontSize:14,color:"var(--mid)",marginBottom:24}}>${parseFloat(amt||0).toFixed(2)} to {recip} on {date}</div>
      <button className="btn-primary" style={{width:"100%"}} onClick={()=>{onOk("Transfer scheduled");onClose();setDone(false);setRecip("");setAmt("");setDate("");}}>Done</button>
    </div>}
  </Modal>);
}



export default ModalSchedule;
