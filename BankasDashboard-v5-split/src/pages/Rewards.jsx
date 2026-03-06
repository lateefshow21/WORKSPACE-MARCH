import React, { useState } from "react";
import { T } from "../data/constants";

function PageRewards(){
  const points=12850;const nextTier=20000;const pct=Math.round((points/nextTier)*100);const[copied,setCopied]=useState(false);const code="BANKAS-RZ4X9";
  return(<div style={{display:"flex",flexDirection:"column",gap:16}}>
    <div style={{background:`linear-gradient(135deg,${T.em},${T.em6})`,borderRadius:24,padding:"28px 32px",color:"white",position:"relative",overflow:"hidden"}}>
      <div style={{position:"absolute",top:-40,right:-40,width:180,height:180,borderRadius:"50%",background:"rgba(255,255,255,.08)"}}/>
      <div style={{position:"relative",zIndex:2}}>
        <div style={{fontSize:12,fontWeight:600,opacity:.7,textTransform:"uppercase",letterSpacing:1,marginBottom:4}}>Your Points</div>
        <div style={{fontSize:48,fontWeight:900,fontFamily:"var(--fd)",lineHeight:1}}>{points.toLocaleString()}</div>
        <div style={{fontSize:13,opacity:.7,marginTop:8,marginBottom:20}}>Gold Member &middot; {(nextTier-points).toLocaleString()} pts to Platinum</div>
        <div style={{height:8,background:"rgba(255,255,255,.2)",borderRadius:4,overflow:"hidden"}}><div style={{height:"100%",width:`${pct}%`,background:"white",borderRadius:4,transition:"width 1s"}}/></div>
        <div style={{display:"flex",justifyContent:"space-between",marginTop:4}}><span style={{fontSize:11,opacity:.6}}>Gold</span><span style={{fontSize:11,opacity:.6}}>Platinum</span></div>
      </div>
    </div>
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
      <div style={{background:"var(--card)",borderRadius:20,border:"1px solid var(--brd)",padding:"22px 24px"}}>
        <div style={{fontWeight:700,fontSize:15,color:"var(--ink)",fontFamily:"var(--fd)",marginBottom:14}}>Referral Program</div>
        <div style={{fontSize:13,color:"var(--mid)",lineHeight:1.7,marginBottom:14}}>Invite friends and earn 500 pts per referral. Your friend gets 200 welcome points!</div>
        <div style={{display:"flex",gap:8,alignItems:"center",padding:"12px 14px",background:"var(--brd2)",borderRadius:12,marginBottom:12}}><span style={{fontSize:14,fontWeight:700,color:"var(--ink)",fontFamily:"monospace",flex:1,letterSpacing:2}}>{code}</span><button onClick={()=>{navigator.clipboard?.writeText(code);setCopied(true);setTimeout(()=>setCopied(false),1800);}} style={{color:T.em,fontWeight:700,fontSize:12,background:T.emL,padding:"6px 12px",borderRadius:8,cursor:"pointer"}}>{copied?"Copied!":"Copy"}</button></div>
        <button className="btn-primary" style={{width:"100%"}}>Share Referral Link</button>
      </div>
      <div style={{background:"var(--card)",borderRadius:20,border:"1px solid var(--brd)",padding:"22px 24px"}}>
        <div style={{fontWeight:700,fontSize:15,color:"var(--ink)",fontFamily:"var(--fd)",marginBottom:14}}>Point History</div>
        {[{l:"Salary bonus",pts:"+250",c:T.em,t:"Today"},{l:"Bill reward",pts:"+50",c:T.em,t:"2d ago"},{l:"Amazon cashback",pts:"+180",c:T.em,t:"5d ago"},{l:"Card upgrade",pts:"-500",c:T.red,t:"1w ago"},{l:"Referral bonus",pts:"+500",c:T.em,t:"2w ago"}].map((h,i)=><div key={i} style={{display:"flex",alignItems:"center",gap:12,padding:"10px 0",borderBottom:i<4?"1px solid var(--brd2)":"none"}}><div style={{width:8,height:8,borderRadius:"50%",background:h.c,flexShrink:0}}/><div style={{flex:1}}><div style={{fontSize:13,color:"var(--ink)"}}>{h.l}</div><div style={{fontSize:11,color:"var(--lite)",marginTop:1}}>{h.t}</div></div><span style={{fontSize:14,fontWeight:700,color:h.c}}>{h.pts}</span></div>)}
      </div>
    </div>
  </div>);
}


export default PageRewards;
