import React, { useState, useEffect } from "react";
import { T } from "../data/constants";
import { Modal } from "../components/UI";

function ModalBudgetEdit({open,onClose,onOk,budgets,setBudgets}){
  const[local,setLocal]=useState([]);
  useEffect(()=>{if(open)setLocal(budgets.map(b=>({...b,nb:String(b.limit||b.budget||300)})));},[open,budgets]);
  const save=()=>{setBudgets(local.map(b=>({...b,budget:parseFloat(b.nb)||300,limit:parseFloat(b.nb)||300})));onOk("Budgets updated");onClose();};
  return(<Modal open={open} onClose={onClose} title="Edit Monthly Budgets" wide>
    <div style={{display:"flex",flexDirection:"column",gap:12}}>
      {local.map((b,i)=>(<div key={b.cat||b.label} style={{display:"flex",alignItems:"center",gap:14,padding:"12px 16px",borderRadius:14,border:"1px solid var(--brd)"}}><div style={{width:14,height:14,borderRadius:4,background:b.color||b.c||T.em,flexShrink:0}}/><span style={{fontSize:14,fontWeight:600,color:"var(--ink)",flex:1}}>{b.cat||b.label}</span><span style={{fontSize:12,color:"var(--mid)"}}>Spent: ${(b.spent||0).toFixed(0)}</span><div style={{position:"relative",width:120}}><span style={{position:"absolute",left:11,top:"50%",transform:"translateY(-50%)",fontSize:13,color:"var(--em)",fontWeight:700}}>$</span><input className="input-field" style={{paddingLeft:26,fontSize:14,fontWeight:700,height:38,borderRadius:10}} type="number" value={local[i]?.nb||""} onChange={e=>setLocal(l=>l.map((x,j)=>j===i?{...x,nb:e.target.value}:x))}/></div></div>))}
      <div style={{display:"flex",gap:10,marginTop:4}}><button className="btn-ghost" style={{flex:1}} onClick={onClose}>Cancel</button><button className="btn-primary" style={{flex:2}} onClick={save}>Save Budgets</button></div>
    </div>
  </Modal>);
}



export default ModalBudgetEdit;
