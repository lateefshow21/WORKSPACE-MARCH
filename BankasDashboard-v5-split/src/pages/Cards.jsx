import React, { useState } from "react";
import Ic from "../components/Icon";
import { T, fmt, CARDS } from "../data/constants";

function PageCards({onAddCard,onTopUp,onTransfer}){
  const [sel,setSel]=useState(0);
  return(
    <div className="fu" style={{display:"flex",flexDirection:"column",gap:20}}>
      <div style={{display:"flex",gap:20,alignItems:"start"}}>
        <div style={{flex:1,display:"flex",flexDirection:"column",gap:14}}>
          {CARDS.map((card,i)=>{const active=sel===i;return(
            <div key={card.id} onClick={()=>setSel(i)} className="ch" style={{cursor:"pointer",borderRadius:20,padding:"22px 24px",position:"relative",overflow:"hidden",background:`linear-gradient(135deg,${card.grad[0]},${card.grad[1]},${card.grad[2]})`,boxShadow:active?"0 12px 40px rgba(0,0,0,.2)":"0 2px 8px rgba(0,0,0,.08)",transform:active?"scale(1.01)":"scale(1)",transition:"all .25s",minHeight:160}}>
              <div style={{position:"absolute",top:-30,right:-30,width:140,height:140,borderRadius:"50%",background:"rgba(255,255,255,.08)"}}/>
              <div style={{position:"absolute",bottom:-40,left:-20,width:150,height:150,borderRadius:"50%",background:"rgba(255,255,255,.05)"}}/>
              <div style={{position:"relative",zIndex:2}}>
                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:18}}>
                  <div style={{display:"flex",alignItems:"center",gap:8}}><div style={{width:24,height:24,borderRadius:6,background:"rgba(255,255,255,.2)",display:"flex",alignItems:"center",justifyContent:"center"}}><svg width={13} height={13} viewBox="0 0 32 32" fill="none"><path d="M8 22L14 13L19 18L26 9" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/><path d="M26 9H20M26 9V15" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg></div><span style={{color:"white",fontWeight:700,fontSize:13}}>Bankas</span></div>
                  <span style={{color:"white",fontWeight:900,fontSize:15,letterSpacing:2,fontStyle:"italic"}}>{card.brand}</span>
                </div>
                <div style={{color:"rgba(255,255,255,.9)",fontFamily:"monospace",letterSpacing:"0.17em",fontSize:14,marginBottom:16}}>**** **** **** {card.last4}</div>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-end"}}>
                  <div><div style={{color:"rgba(255,255,255,.5)",fontSize:9,textTransform:"uppercase",letterSpacing:1,marginBottom:2}}>Holder</div><div style={{color:"white",fontWeight:700,fontSize:13}}>{card.holder}</div></div>
                  <div style={{textAlign:"center"}}><div style={{color:"rgba(255,255,255,.5)",fontSize:9,textTransform:"uppercase",letterSpacing:1,marginBottom:2}}>Balance</div><div style={{color:"white",fontWeight:800,fontSize:15}}>{fmt(card.bal)}</div></div>
                  <div style={{textAlign:"right"}}><div style={{color:"rgba(255,255,255,.5)",fontSize:9,textTransform:"uppercase",letterSpacing:1,marginBottom:2}}>Expires</div><div style={{color:"white",fontWeight:700,fontSize:13}}>{card.exp}</div></div>
                </div>
              </div>
            </div>
          );})}
          <button className="bg2" style={{justifyContent:"center",borderStyle:"dashed"}} onClick={onAddCard}><Ic n="plus" s={15} c="var(--mid)"/>Add New Card</button>
        </div>
        <div style={{width:300,display:"flex",flexDirection:"column",gap:14}}>
          <div style={{background:"var(--card)",borderRadius:20,border:"1px solid var(--brd)",padding:"20px"}}>
            <div style={{fontSize:15,fontWeight:700,color:"var(--ink)",marginBottom:14}}>Quick Actions</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
              {[{l:"Top Up",icon:"arD",f:onTopUp,c:T.em},{l:"Transfer",icon:"send",f:onTransfer,c:T.blu},{l:"Freeze Card",icon:"lock",f:()=>{},c:T.amb},{l:"Settings",icon:"settings",f:()=>{},c:T.vio}].map(a=>(
                <button key={a.l} onClick={a.f} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:7,padding:"14px 0",border:"1.5px solid var(--brd)",borderRadius:14,background:"var(--card)",cursor:"pointer",transition:"all .2s"}} onMouseEnter={e=>{e.currentTarget.style.background=a.c+"1a";e.currentTarget.style.borderColor=a.c+"66";}} onMouseLeave={e=>{e.currentTarget.style.background="var(--card)";e.currentTarget.style.borderColor="var(--brd)";}}>
                  <div style={{width:38,height:38,borderRadius:11,background:a.c+"1a",display:"flex",alignItems:"center",justifyContent:"center"}}><Ic n={a.icon} s={18} c={a.c}/></div>
                  <span style={{fontSize:12,fontWeight:600,color:"var(--ink3)"}}>{a.l}</span>
                </button>
              ))}
            </div>
          </div>
          <div style={{background:"var(--card)",borderRadius:20,border:"1px solid var(--brd)",padding:"20px"}}>
            <div style={{fontSize:15,fontWeight:700,color:"var(--ink)",marginBottom:14}}>Card Stats</div>
            {[["Total Balance",fmt(CARDS.reduce((a,c)=>a+c.bal,0))],["Cards Active","3 of 3"],["Spending Limit",fmt(25000)],["Available",fmt(22650)]].map(([k,v])=>(
              <div key={k} style={{display:"flex",justifyContent:"space-between",padding:"10px 0",borderBottom:"1px solid var(--brd2)"}}>
                <span style={{fontSize:13,color:"var(--mid)"}}>{k}</span>
                <span style={{fontSize:13,fontWeight:700,color:"var(--ink)"}}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Loans Page ────────────────────────────────────────────────────────────────

export default PageCards;
