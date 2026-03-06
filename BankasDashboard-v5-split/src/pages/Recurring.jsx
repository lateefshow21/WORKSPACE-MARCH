import React, { useState } from "react";
import Ic from "../components/Icon";
import { T, RECURRING_INIT } from "../data/constants";
import { KpiCardV4 } from "../components/Charts";
import { Toggle } from "../components/UI";

function PageRecurring({onOk}){
  const[items,setItems]=useState(RECURRING_INIT);
  const toggle=id=>setItems(prev=>prev.map(x=>x.id===id?{...x,active:!x.active}:x));
  const remove=id=>setItems(prev=>prev.filter(x=>x.id!==id));
  const active=items.filter(x=>x.active);
  return(<div style={{display:"flex",flexDirection:"column",gap:16}}>
    <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:14}}>
      <KpiCardV4 icon="repeat" label="Active Payments" value={`${active.length} payments`} color={T.em}/>
      <KpiCardV4 icon="dollar" label="Monthly Total" value={`$${active.reduce((s,x)=>s+x.amt,0).toFixed(2)}`} color={T.blue}/>
      <KpiCardV4 icon="calendar" label="Next Payment" value="01 Feb 2024" color={T.amber}/>
    </div>
    <div style={{background:"var(--card)",borderRadius:20,border:"1px solid var(--brd)",overflow:"hidden"}}>
      {items.map((item,i)=><div key={item.id} style={{display:"flex",alignItems:"center",gap:14,padding:"16px 22px",borderBottom:i<items.length-1?"1px solid var(--brd2)":"none"}}>
        <div style={{width:44,height:44,borderRadius:13,background:item.c+"1a",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><Ic n={item.icon} s={20} c={item.c}/></div>
        <div style={{flex:1}}><div style={{fontSize:14,fontWeight:600,color:"var(--ink)"}}>{item.name}</div><div style={{fontSize:12,color:"var(--lite)",marginTop:2}}>{item.freq} &middot; Next: {item.next}</div></div>
        <div style={{fontSize:16,fontWeight:800,color:"var(--ink)",fontFamily:"var(--fd)",marginRight:8}}>${item.amt.toFixed(2)}</div>
        <Toggle on={item.active} set={()=>toggle(item.id)} color={item.c}/>
        <button onClick={()=>remove(item.id)} style={{width:32,height:32,borderRadius:9,border:"1px solid var(--brd)",background:"var(--card)",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",marginLeft:8}} onMouseEnter={e=>{e.currentTarget.style.background=T.redL;}} onMouseLeave={e=>{e.currentTarget.style.background="var(--card)";}}><Ic n="trash" s={13} c={T.red}/></button>
      </div>)}
    </div>
  </div>);
}


export default PageRecurring;
