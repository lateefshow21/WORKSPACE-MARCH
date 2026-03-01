import React, { useState } from "react";
import Ic from "./Icon";
import { T } from "../data/constants";

function FAB({onAction}){
  const[open,setOpen]=useState(false);
  const items=[{icon:"arD",label:"Top Up",act:"topup",c:T.em},{icon:"send",label:"Send",act:"transfer",c:T.blue},{icon:"arU",label:"Request",act:"request",c:T.violet},{icon:"split",label:"Split",act:"split",c:T.amber}];
  return(<div style={{position:"fixed",bottom:32,left:"50%",transform:"translateX(-50%)",zIndex:500,display:"flex",flexDirection:"column",alignItems:"center",gap:10}}>
    {open&&items.map((item,i)=><button key={item.act} style={{width:48,height:48,borderRadius:"50%",background:"var(--card)",border:`2px solid ${item.c}`,boxShadow:"var(--shadow-lg)",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}} title={item.label} onClick={()=>{onAction(item.act);setOpen(false);}}><Ic n={item.icon} s={18} c={item.c}/></button>)}
    <button onClick={()=>setOpen(o=>!o)} style={{width:58,height:58,borderRadius:"50%",background:`linear-gradient(135deg,${T.em},${T.em6})`,boxShadow:`0 6px 24px ${T.em}44`,border:"none",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",transition:"all .25s",transform:open?"rotate(45deg)":"rotate(0deg)"}}>
      <Ic n="plus" s={26} c="white"/>
    </button>
  </div>);
}


export default FAB;
