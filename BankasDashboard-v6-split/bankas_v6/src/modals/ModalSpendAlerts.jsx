import React, { useState } from "react";
import Ic from "../components/Icon";
import { T } from "../data/constants";
import { Modal, Toggle } from "../components/UI";

function ModalSpendAlerts({open,onClose,onOk}){
  const[alerts,setAlerts]=useState({Shopping:500,Food:300,Transport:200,Bills:400,Other:100});const[enabled,setEnabled]=useState(true);
  return(<Modal open={open} onClose={onClose} title="Spend Alerts" wide>
    <div style={{display:"flex",flexDirection:"column",gap:16}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"12px 16px",background:"var(--brd2)",borderRadius:14}}><div><div style={{fontSize:14,fontWeight:700,color:"var(--ink)"}}>Enable Spend Alerts</div><div style={{fontSize:12,color:"var(--lite)",marginTop:1}}>Get notified when approaching category limits.</div></div><Toggle on={enabled} set={setEnabled}/></div>
      {enabled&&<div style={{display:"flex",flexDirection:"column",gap:10}}>{Object.entries(alerts).map(([cat,val])=>(<div key={cat} style={{display:"flex",alignItems:"center",gap:14,padding:"12px 16px",borderRadius:14,border:"1px solid var(--brd)"}}><span style={{fontSize:14,fontWeight:600,color:"var(--ink)",flex:1}}>{cat}</span><button onClick={()=>setAlerts(a=>({...a,[cat]:Math.max(50,a[cat]-50)}))} style={{width:28,height:28,borderRadius:8,border:"1px solid var(--brd)",background:"var(--card)",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}><Ic n="minus" s={12} c="var(--mid)"/></button><span style={{fontSize:15,fontWeight:800,color:"var(--ink)",minWidth:60,textAlign:"center"}}>${val}</span><button onClick={()=>setAlerts(a=>({...a,[cat]:a[cat]+50}))} style={{width:28,height:28,borderRadius:8,border:"1px solid var(--brd)",background:"var(--card)",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}><Ic n="plus" s={12} c="var(--mid)"/></button></div>))}</div>}
      <div style={{display:"flex",gap:10}}><button className="btn-ghost" style={{flex:1}} onClick={onClose}>Cancel</button><button className="btn-primary" style={{flex:2}} onClick={()=>{onOk("Spend alerts updated");onClose();}}>Save Alerts</button></div>
    </div>
  </Modal>);
}


export default ModalSpendAlerts;
