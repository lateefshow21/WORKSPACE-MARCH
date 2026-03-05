import React, { useState } from "react";
import Ic from "../components/Icon";
import { T, fmt, TXNS, CARDS, GOALS, SPEND_CATS } from "../data/constants";
import { KpiCard, DonutChart, IncomeChart } from "../components/Charts";

function PageDashboard({setPage,onTopUp,onTransfer,onRequest,onDetail}){
  const [cardIdx,setCardIdx]=useState(0);const card=CARDS[cardIdx];
  return(
    <div style={{display:"flex",flexDirection:"column",gap:20}}>
      {/* KPI Row */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14}}>
        {[{label:"Balance",value:"$592,323",change:"+3.5%",up:true,icon:"wallet",delay:0},{label:"Income",value:"$149,513",change:"-3.5%",up:false,icon:"dollar",delay:60},{label:"Savings",value:"$79,290",change:"-3.5%",up:false,icon:"piggy",delay:120},{label:"Expenses",value:"$198,560",change:"+3.5%",up:true,icon:"bar",delay:180}].map(k=><KpiCard key={k.label} {...k}/>)}
      </div>
      {/* Main Grid */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 300px",gap:18,alignItems:"start"}}>
        {/* Left col */}
        <div style={{display:"flex",flexDirection:"column",gap:18}}>
          <IncomeChart/>
          {/* Spending + Donut */}
          <div style={{background:"var(--card)",borderRadius:20,border:"1px solid var(--brd)",padding:"22px"}}>
            <div style={{fontWeight:700,fontSize:16,color:"var(--ink)",fontFamily:"var(--fd)",marginBottom:16}}>Spending Breakdown</div>
            <DonutChart data={SPEND_CATS}/>
          </div>
        </div>
        {/* Mid col — transactions */}
        <div style={{background:"var(--card)",borderRadius:20,border:"1px solid var(--brd)",padding:"20px"}}>
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14}}>
            <span style={{fontWeight:700,fontSize:16,color:"var(--ink)",fontFamily:"var(--fd)"}}>Recent Transactions</span>
            <button onClick={()=>setPage("transactions")} style={{fontSize:12,color:T.em,fontWeight:700,background:"none",cursor:"pointer"}}>View All →</button>
          </div>
          <div style={{display:"flex",flexDirection:"column",gap:2}}>
            {TXNS.slice(0,8).map((t,i)=>{const cc={Shopping:T.amb,Transfer:T.blu,Income:T.em,Food:T.ros,Bills:T.vio}[t.cat]||T.mid;return(
              <div key={t.id} className="fu" style={{display:"flex",alignItems:"center",gap:12,padding:"10px 8px",borderRadius:13,cursor:"pointer",transition:"background .15s",animationDelay:`${i*30}ms`}} onClick={()=>onDetail(t)} onMouseEnter={e=>e.currentTarget.style.background="var(--brd2)"} onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                <div style={{width:42,height:42,borderRadius:13,background:cc+"22",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}><Ic n={t.icon} s={17} c={cc}/></div>
                <div style={{flex:1,minWidth:0}}><div style={{fontSize:13,fontWeight:600,color:"var(--ink)",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{t.label}</div><div style={{fontSize:11,color:"var(--lite)",marginTop:2}}>{t.date}</div></div>
                <span style={{fontSize:13,fontWeight:800,color:t.amt>0?T.em:"var(--ink)",fontFamily:"var(--fd)",whiteSpace:"nowrap"}}>{t.amt>0?"+":""}{fmt(Math.abs(t.amt))}</span>
              </div>
            );})}
          </div>
        </div>
        {/* Right col */}
        <div style={{display:"flex",flexDirection:"column",gap:16}}>
          {/* Card Carousel */}
          <div style={{background:"var(--card)",borderRadius:20,border:"1px solid var(--brd)",padding:"18px"}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14}}>
              <span style={{fontWeight:700,fontSize:15,color:"var(--ink)",fontFamily:"var(--fd)"}}>My Cards</span>
              <button onClick={()=>setPage("cards")} style={{fontSize:11,color:T.em,fontWeight:700,background:"none",cursor:"pointer"}}>Manage →</button>
            </div>
            <div style={{display:"flex",gap:5,marginBottom:10}}>{CARDS.map((_,i)=><button key={i} onClick={()=>setCardIdx(i)} style={{flex:i===cardIdx?3:1,height:4,borderRadius:4,background:i===cardIdx?T.em:"var(--brd2)",border:"none",cursor:"pointer",transition:"all .3s"}}/>)}</div>
            <div className="pi" key={card.id} style={{borderRadius:18,padding:"18px 20px",position:"relative",overflow:"hidden",background:`linear-gradient(135deg,${card.grad[0]},${card.grad[1]},${card.grad[2]})`,minHeight:130}}>
              <div style={{position:"absolute",top:-25,right:-25,width:120,height:120,borderRadius:"50%",background:"rgba(255,255,255,.08)"}}/>
              <div style={{position:"absolute",bottom:-35,left:-15,width:130,height:130,borderRadius:"50%",background:"rgba(255,255,255,.05)"}}/>
              <div style={{position:"relative",zIndex:2}}>
                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:16}}>
                  <span style={{color:"white",fontWeight:700,fontSize:12}}>Bankas</span>
                  <span style={{color:"white",fontWeight:900,fontSize:13,letterSpacing:2,fontStyle:"italic"}}>{card.brand}</span>
                </div>
                <div style={{color:"rgba(255,255,255,.9)",fontFamily:"monospace",letterSpacing:"0.15em",fontSize:12,marginBottom:14}}>**** **** **** {card.last4}</div>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-end"}}>
                  <div><div style={{color:"rgba(255,255,255,.5)",fontSize:8,textTransform:"uppercase",letterSpacing:1,marginBottom:2}}>Holder</div><div style={{color:"white",fontWeight:700,fontSize:11}}>{card.holder}</div></div>
                  <div style={{textAlign:"right"}}><div style={{color:"rgba(255,255,255,.5)",fontSize:8,textTransform:"uppercase",letterSpacing:1,marginBottom:2}}>Balance</div><div style={{color:"white",fontWeight:800,fontSize:13}}>{fmt(card.bal)}</div></div>
                </div>
              </div>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:7,marginTop:12}}>
              {[{l:"Top Up",icon:"arD",f:onTopUp},{l:"Transfer",icon:"send",f:onTransfer},{l:"Request",icon:"arU",f:onRequest}].map(a=>(
                <button key={a.l} onClick={a.f} style={{display:"flex",flexDirection:"column",alignItems:"center",gap:5,padding:"10px 0",border:"1.5px solid var(--brd)",borderRadius:12,background:"var(--card)",cursor:"pointer",fontSize:11,fontWeight:600,color:"var(--ink3)",transition:"all .18s"}} onMouseEnter={e=>{e.currentTarget.style.background=T.emL;e.currentTarget.style.borderColor=T.emM;}} onMouseLeave={e=>{e.currentTarget.style.background="var(--card)";e.currentTarget.style.borderColor="var(--brd)";}}>
                  <Ic n={a.icon} s={16} c="var(--mid)"/>{a.l}
                </button>
              ))}
            </div>
          </div>
          {/* Savings Goals */}
          <div style={{background:"var(--card)",borderRadius:20,border:"1px solid var(--brd)",padding:"18px"}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14}}>
              <span style={{fontWeight:700,fontSize:15,color:"var(--ink)",fontFamily:"var(--fd)"}}>Savings Goals</span>
              <button style={{width:26,height:26,borderRadius:"50%",border:"1.5px solid var(--brd)",display:"flex",alignItems:"center",justifyContent:"center",background:"none",cursor:"pointer",transition:"all .15s"}} onMouseEnter={e=>{e.currentTarget.style.background=T.emL;e.currentTarget.style.borderColor=T.em;}} onMouseLeave={e=>{e.currentTarget.style.background="none";e.currentTarget.style.borderColor="var(--brd)";}}>
                <Ic n="plus" s={13} c="var(--mid)"/>
              </button>
            </div>
            {GOALS.map((g,i)=>{const pct=Math.round((g.cur/g.tgt)*100);return(
              <div key={g.l} className="fu" style={{marginBottom:i<GOALS.length-1?14:0,animationDelay:`${i*60}ms`}}>
                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:6}}>
                  <div style={{width:30,height:30,borderRadius:9,background:g.c+"1a",display:"flex",alignItems:"center",justifyContent:"center"}}><Ic n={g.icon} s={14} c={g.c}/></div>
                  <span style={{fontSize:12,fontWeight:600,color:"var(--ink)",flex:1}}>{g.l}</span>
                  <span style={{fontSize:12,fontWeight:800,color:g.c}}>{pct}%</span>
                </div>
                <div className="pb"><div className="pf" style={{width:`${pct}%`,background:`linear-gradient(90deg,${g.c},${g.c}bb)`}}/></div>
                <div style={{fontSize:10,color:"var(--lite)",marginTop:4}}>{fmt(g.cur)} of {fmt(g.tgt)}</div>
              </div>
            );})}
          </div>
        </div>
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// HEADER PANELS
// ═════════════════════════════════════════════════════════════════════════════

export default PageDashboard;
