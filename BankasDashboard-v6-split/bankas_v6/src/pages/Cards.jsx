import React, { useState } from "react";
import Ic from "../components/Icon";
import { T, fmt, CARDS, TXNS } from "../data/constants";
import { SparkLine } from "../components/Charts";
import { SBadge, ConfirmDialog } from "../components/UI";

const CARD_TXNS = {
  1: TXNS.filter((_,i) => i % 3 === 0).slice(0,5),
  2: TXNS.filter((_,i) => i % 3 === 1).slice(0,4),
  3: TXNS.filter((_,i) => i % 3 === 2).slice(0,4),
};

export default function PageCards({ onAddCard, onTopUp, onTransfer, onVirtual, toast }) {
  const [sel,      setSel]      = useState(0);
  const [cards,    setCards]    = useState(CARDS);
  const [confirm,  setConfirm]  = useState(null); // {action, cardId}
  const [showNum,  setShowNum]  = useState(false);

  const card = cards[sel];

  const toggleFreeze = id => {
    setCards(prev => prev.map(c => c.id === id ? { ...c, frozen:!c.frozen } : c));
  };

  const cardSpend = CARD_TXNS[card?.id] || [];
  const totalSpend = cardSpend.filter(t => t.amt < 0).reduce((a,t) => a + Math.abs(t.amt), 0);
  const utilization = Math.round((totalSpend / (card?.limit || 1)) * 100);

  return (
    <div className="fu" style={{ display:"flex", flexDirection:"column", gap:20 }}>

      {/* ── Summary stats ──────────────────────────────────────────────── */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14 }}>
        {[
          { l:"Total Balance",  v:fmt(cards.reduce((a,c)=>a+c.bal,0)), c:T.em,  icon:"wallet" },
          { l:"Total Limit",    v:fmt(cards.reduce((a,c)=>a+(c.limit||0),0)), c:T.blu, icon:"target" },
          { l:"Available",      v:fmt(cards.reduce((a,c)=>a+(c.limit||0)-c.bal,0)), c:T.vio, icon:"okC" },
        ].map(k => (
          <div key={k.l} className="ch" style={{ background:"var(--card)", borderRadius:18,
            border:"1px solid var(--brd)", padding:"18px 20px" }}>
            <div style={{ display:"flex", alignItems:"center", gap:10 }}>
              <div style={{ width:40,height:40,borderRadius:12,background:k.c+"1a",
                display:"flex",alignItems:"center",justifyContent:"center" }}>
                <Ic n={k.icon} s={18} c={k.c}/>
              </div>
              <div>
                <div style={{ fontSize:20,fontWeight:900,color:"var(--ink)",fontFamily:"var(--fd)" }}>{k.v}</div>
                <div style={{ fontSize:11,color:"var(--lite)" }}>{k.l}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display:"flex", gap:20, alignItems:"start" }}>

        {/* Left: card list */}
        <div style={{ flex:1, display:"flex", flexDirection:"column", gap:14 }}>
          {cards.map((c, i) => {
            const active = sel === i;
            return (
              <div key={c.id} onClick={() => setSel(i)} className="ch"
                style={{ cursor:"pointer", borderRadius:20, padding:"22px 24px",
                  position:"relative", overflow:"hidden",
                  background:`linear-gradient(135deg,${c.grad[0]},${c.grad[1]},${c.grad[2]})`,
                  boxShadow: active ? "0 12px 40px rgba(0,0,0,.25)" : "0 2px 8px rgba(0,0,0,.08)",
                  transform: active ? "scale(1.01)" : "scale(1)",
                  transition:"all .25s", minHeight:160,
                  filter: c.frozen ? "grayscale(60%) brightness(0.85)" : "none" }}>
                <div style={{ position:"absolute",top:-30,right:-30,width:140,height:140,
                  borderRadius:"50%",background:"rgba(255,255,255,.08)" }}/>
                {c.frozen && (
                  <div style={{ position:"absolute",top:12,right:16,background:"rgba(0,0,0,.5)",
                    color:"white",padding:"3px 10px",borderRadius:20,fontSize:11,fontWeight:700,
                    display:"flex",alignItems:"center",gap:4,zIndex:3 }}>
                    <Ic n="lock" s={11} c="white"/> Frozen
                  </div>
                )}
                <div style={{ position:"relative", zIndex:2 }}>
                  <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:18 }}>
                    <span style={{ color:"white",fontWeight:700,fontSize:13 }}>Bankas</span>
                    <span style={{ color:"white",fontWeight:900,fontSize:15,letterSpacing:2,fontStyle:"italic" }}>{c.brand}</span>
                  </div>
                  <div style={{ color:"rgba(255,255,255,.85)",fontFamily:"monospace",letterSpacing:"0.17em",fontSize:14,marginBottom:16 }}>
                    {active && showNum ? c.last4.padStart(16,"•").replace(/(.{4})/g,"$1 ").trim() : `•••• •••• •••• ${c.last4}`}
                  </div>
                  <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-end" }}>
                    <div><div style={{ color:"rgba(255,255,255,.5)",fontSize:9,textTransform:"uppercase",letterSpacing:1,marginBottom:2 }}>Holder</div><div style={{ color:"white",fontWeight:700,fontSize:13 }}>{c.holder}</div></div>
                    <div style={{ textAlign:"center" }}><div style={{ color:"rgba(255,255,255,.5)",fontSize:9,textTransform:"uppercase",letterSpacing:1,marginBottom:2 }}>Balance</div><div style={{ color:"white",fontWeight:800,fontSize:15 }}>{fmt(c.bal)}</div></div>
                    <div style={{ textAlign:"right" }}><div style={{ color:"rgba(255,255,255,.5)",fontSize:9,textTransform:"uppercase",letterSpacing:1,marginBottom:2 }}>Expires</div><div style={{ color:"white",fontWeight:700,fontSize:13 }}>{c.exp}</div></div>
                  </div>
                </div>
              </div>
            );
          })}

          <button className="bg2" style={{ justifyContent:"center", borderStyle:"dashed" }} onClick={onAddCard}>
            <Ic n="plus" s={15} c="var(--mid)"/>Add New Card
          </button>
        </div>

        {/* Right: details panel */}
        <div style={{ width:320, display:"flex", flexDirection:"column", gap:14 }}>

          {/* Quick actions */}
          <div style={{ background:"var(--card)", borderRadius:20, border:"1px solid var(--brd)", padding:"20px" }}>
            <div style={{ fontSize:15,fontWeight:700,color:"var(--ink)",marginBottom:14 }}>Quick Actions</div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
              {[
                { l:"Top Up",    icon:"arD",     f:onTopUp,    c:T.em  },
                { l:"Transfer",  icon:"send",    f:onTransfer, c:T.blu },
                { l:card?.frozen?"Unfreeze":"Freeze", icon:"lock",
                  f:() => setConfirm({ action: card.frozen?"unfreeze":"freeze", cardId:card.id }), c:T.amb },
                { l:"Virtual",   icon:"zap",     f:onVirtual,  c:T.vio },
              ].map(a => (
                <button key={a.l} onClick={a.f}
                  style={{ display:"flex",flexDirection:"column",alignItems:"center",gap:7,padding:"14px 0",
                    border:"1.5px solid var(--brd)",borderRadius:14,background:"var(--card)",
                    cursor:"pointer",transition:"all .2s" }}
                  onMouseEnter={e => { e.currentTarget.style.background=a.c+"1a"; e.currentTarget.style.borderColor=a.c+"66"; }}
                  onMouseLeave={e => { e.currentTarget.style.background="var(--card)"; e.currentTarget.style.borderColor="var(--brd)"; }}>
                  <div style={{ width:38,height:38,borderRadius:11,background:a.c+"1a",
                    display:"flex",alignItems:"center",justifyContent:"center" }}>
                    <Ic n={a.icon} s={18} c={a.c}/>
                  </div>
                  <span style={{ fontSize:12,fontWeight:600,color:"var(--ink3)" }}>{a.l}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Card utilization */}
          <div style={{ background:"var(--card)", borderRadius:20, border:"1px solid var(--brd)", padding:"20px" }}>
            <div style={{ fontSize:15,fontWeight:700,color:"var(--ink)",marginBottom:14 }}>Card Details</div>
            {[
              ["Balance",    fmt(card?.bal)],
              ["Credit Limit",fmt(card?.limit||0)],
              ["Available",  fmt((card?.limit||0) - (card?.bal||0))],
              ["Expires",    card?.exp],
              ["Status",     card?.frozen ? "Frozen" : "Active"],
              ["Contactless",card?.contactless ? "Enabled" : "Disabled"],
            ].map(([k,v]) => (
              <div key={k} style={{ display:"flex",justifyContent:"space-between",
                padding:"9px 0",borderBottom:"1px solid var(--brd2)" }}>
                <span style={{ fontSize:13,color:"var(--mid)" }}>{k}</span>
                <span style={{ fontSize:13,fontWeight:700,color:"var(--ink)" }}>{v}</span>
              </div>
            ))}
            {/* Utilization bar */}
            <div style={{ marginTop:14 }}>
              <div style={{ display:"flex",justifyContent:"space-between",marginBottom:6 }}>
                <span style={{ fontSize:12,color:"var(--mid)" }}>Utilization</span>
                <span style={{ fontSize:12,fontWeight:700,
                  color:utilization>80?T.red:utilization>60?T.amb:T.em }}>{utilization}%</span>
              </div>
              <div className="pb">
                <div className="pf" style={{ width:`${utilization}%`,
                  background:`linear-gradient(90deg,${utilization>80?T.red:utilization>60?T.amb:T.em},${utilization>80?T.red:utilization>60?T.amb:T.em}bb)` }}/>
              </div>
            </div>
          </div>

          {/* Recent card transactions */}
          <div style={{ background:"var(--card)", borderRadius:20, border:"1px solid var(--brd)", padding:"20px" }}>
            <div style={{ fontSize:14,fontWeight:700,color:"var(--ink)",marginBottom:12 }}>Card Transactions</div>
            {(CARD_TXNS[card?.id]||[]).slice(0,4).map(t => {
              const cc = {Shopping:T.amb,Transfer:T.blu,Income:T.em,Food:T.ros,Bills:T.vio}[t.cat]||T.mid;
              return (
                <div key={t.id} style={{ display:"flex",alignItems:"center",gap:10,
                  padding:"8px 0",borderBottom:"1px solid var(--brd2)" }}>
                  <div style={{ width:32,height:32,borderRadius:9,background:cc+"22",
                    display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
                    <Ic n={t.icon} s={14} c={cc}/>
                  </div>
                  <div style={{ flex:1,minWidth:0 }}>
                    <div style={{ fontSize:12,fontWeight:600,color:"var(--ink)",
                      whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis" }}>{t.label}</div>
                    <div style={{ fontSize:10,color:"var(--lite)" }}>{t.date}</div>
                  </div>
                  <span style={{ fontSize:12,fontWeight:800,color:t.amt>0?T.em:"var(--ink)",fontFamily:"var(--fd)" }}>
                    {t.amt>0?"+":""}{fmt(Math.abs(t.amt))}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* ── Confirm freeze dialog ────────────────────────────────────────── */}
      <ConfirmDialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        onConfirm={() => {
          toggleFreeze(confirm.cardId);
          setConfirm(null);
        }}
        title={confirm?.action === "freeze" ? "Freeze Card?" : "Unfreeze Card?"}
        body={confirm?.action === "freeze"
          ? "Freezing will instantly block all transactions. You can unfreeze anytime."
          : "This will re-enable all transactions on this card."}
        confirmLabel={confirm?.action === "freeze" ? "Freeze Card" : "Unfreeze Card"}
        danger={confirm?.action === "freeze"}
      />
    </div>
  );
}
