import React, { useState } from "react";
import Ic from "../components/Icon";
import { T, REWARD_TIERS, REWARD_HISTORY } from "../data/constants";

const points = 12850;
const nextTier = REWARD_TIERS[3]; // Platinum at 20000
const pct = Math.round((points / nextTier.pts) * 100);
const currentTier = REWARD_TIERS[2]; // Gold
const code = "BANKAS-RZ4X9";

export default function PageRewards() {
  const [copied, setCopied] = useState(false);
  const [tab, setTab] = useState("perks");

  const copy = () => {
    navigator.clipboard?.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="fu" style={{ display:"flex", flexDirection:"column", gap:18 }}>

      {/* Hero banner */}
      <div className="hero-grad" style={{ borderRadius:24, padding:"28px 32px", color:"white",
        position:"relative", overflow:"hidden" }}>
        <div style={{ position:"absolute",top:-40,right:-40,width:200,height:200,
          borderRadius:"50%",background:"rgba(255,255,255,.06)" }}/>
        <div style={{ position:"absolute",bottom:-60,left:-20,width:180,height:180,
          borderRadius:"50%",background:"rgba(255,255,255,.04)" }}/>
        <div style={{ position:"relative",zIndex:2 }}>
          <div style={{ display:"flex",alignItems:"center",gap:10,marginBottom:6 }}>
            <Ic n="star" s={18} c="rgba(255,255,255,.8)"/>
            <span style={{ fontSize:12,fontWeight:700,opacity:.8,textTransform:"uppercase",letterSpacing:1 }}>
              {currentTier.name} Member
            </span>
          </div>
          <div style={{ fontSize:52,fontWeight:900,fontFamily:"var(--fd)",lineHeight:1,marginBottom:8 }}>
            {points.toLocaleString()}
          </div>
          <div style={{ fontSize:13,opacity:.75,marginBottom:20 }}>
            Points Balance · {(nextTier.pts-points).toLocaleString()} pts to {nextTier.name}
          </div>
          <div style={{ height:8,background:"rgba(255,255,255,.2)",borderRadius:4,overflow:"hidden" }}>
            <div style={{ height:"100%",width:`${pct}%`,background:"white",borderRadius:4,transition:"width 1s" }}/>
          </div>
          <div style={{ display:"flex",justifyContent:"space-between",marginTop:5 }}>
            <span style={{ fontSize:11,opacity:.6 }}>{currentTier.name}</span>
            <span style={{ fontSize:11,opacity:.6 }}>{nextTier.name}</span>
          </div>
        </div>
      </div>

      {/* Tier progression */}
      <div style={{ background:"var(--card)", borderRadius:20, border:"1px solid var(--brd)", padding:"22px" }}>
        <div style={{ fontWeight:700,fontSize:15,color:"var(--ink)",fontFamily:"var(--fd)",marginBottom:16 }}>
          Membership Tiers
        </div>
        <div style={{ display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10 }}>
          {REWARD_TIERS.map(tier => {
            const reached = points >= tier.pts;
            const isCurrent = tier.name === currentTier.name;
            return (
              <div key={tier.name} style={{ padding:"16px 14px",borderRadius:16,textAlign:"center",
                border:`2px solid ${isCurrent?tier.c:"var(--brd)"}`,
                background:isCurrent?tier.c+"1a":"var(--card)",
                opacity:reached?1:.55,transition:"all .2s" }}>
                <div style={{ width:42,height:42,borderRadius:"50%",background:tier.c+"1a",
                  display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 10px" }}>
                  <Ic n={tier.icon} s={20} c={tier.c}/>
                </div>
                <div style={{ fontSize:13,fontWeight:800,color:"var(--ink)",marginBottom:4 }}>{tier.name}</div>
                <div style={{ fontSize:11,color:"var(--lite)",marginBottom:8 }}>{tier.pts.toLocaleString()} pts</div>
                {isCurrent && (
                  <span style={{ fontSize:10,fontWeight:700,color:tier.c,background:tier.c+"22",
                    padding:"2px 8px",borderRadius:20 }}>Current</span>
                )}
                {!isCurrent && reached && (
                  <span style={{ fontSize:10,fontWeight:700,color:T.em,background:T.emL,
                    padding:"2px 8px",borderRadius:20 }}>Achieved ✓</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:18 }}>

        {/* Perks + History tabs */}
        <div style={{ background:"var(--card)", borderRadius:20, border:"1px solid var(--brd)", padding:"22px" }}>
          <div className="seg" style={{ marginBottom:16 }}>
            {["perks","history"].map(t => (
              <button key={t} className={`tb${tab===t?" on":""}`}
                onClick={() => setTab(t)} style={{ flex:1,textTransform:"capitalize" }}>{t}</button>
            ))}
          </div>

          {tab === "perks" && (
            <div>
              <div style={{ fontSize:13,color:"var(--mid)",marginBottom:12 }}>
                Your {currentTier.name} perks:
              </div>
              {currentTier.perks.map((p,i) => (
                <div key={i} style={{ display:"flex",alignItems:"center",gap:10,
                  padding:"10px 0",borderBottom:i<currentTier.perks.length-1?"1px solid var(--brd2)":"none" }}>
                  <div style={{ width:28,height:28,borderRadius:8,background:T.emL,
                    display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
                    <Ic n="okC" s={13} c={T.em}/>
                  </div>
                  <span style={{ fontSize:13,color:"var(--ink)" }}>{p}</span>
                </div>
              ))}
            </div>
          )}

          {tab === "history" && (
            <div>
              {REWARD_HISTORY.map((h,i) => (
                <div key={i} style={{ display:"flex",alignItems:"center",gap:10,
                  padding:"10px 0",borderBottom:i<REWARD_HISTORY.length-1?"1px solid var(--brd2)":"none" }}>
                  <div style={{ width:8,height:8,borderRadius:"50%",background:h.c,flexShrink:0 }}/>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:13,color:"var(--ink)" }}>{h.l}</div>
                    <div style={{ fontSize:11,color:"var(--lite)",marginTop:1 }}>{h.t}</div>
                  </div>
                  <span style={{ fontSize:14,fontWeight:800,color:h.c,fontFamily:"var(--fd)" }}>{h.pts}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Referral panel */}
        <div style={{ background:"var(--card)", borderRadius:20, border:"1px solid var(--brd)", padding:"22px" }}>
          <div style={{ fontWeight:700,fontSize:15,color:"var(--ink)",fontFamily:"var(--fd)",marginBottom:6 }}>
            Referral Program
          </div>
          <div style={{ fontSize:13,color:"var(--mid)",lineHeight:1.7,marginBottom:16 }}>
            Invite friends and earn <strong style={{ color:T.em }}>500 pts</strong> per referral.
            Your friend gets <strong style={{ color:T.blu }}>200 welcome points</strong>!
          </div>

          {/* Stats */}
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:16 }}>
            {[["Referrals Sent","12",T.em],["Pts Earned","6,000",T.vio]].map(([l,v,c]) => (
              <div key={l} style={{ background:"var(--brd2)",borderRadius:12,padding:"12px",textAlign:"center" }}>
                <div style={{ fontSize:20,fontWeight:900,color:c,fontFamily:"var(--fd)" }}>{v}</div>
                <div style={{ fontSize:11,color:"var(--lite)",marginTop:3 }}>{l}</div>
              </div>
            ))}
          </div>

          {/* Referral code */}
          <div style={{ display:"flex",gap:8,alignItems:"center",padding:"12px 14px",
            background:"var(--brd2)",borderRadius:12,marginBottom:12 }}>
            <span style={{ fontSize:14,fontWeight:700,color:"var(--ink)",fontFamily:"monospace",flex:1,letterSpacing:2 }}>
              {code}
            </span>
            <button onClick={copy}
              style={{ color:T.em,fontWeight:700,fontSize:12,background:T.emL,
                padding:"6px 12px",borderRadius:8,cursor:"pointer",transition:"all .15s" }}>
              {copied ? "Copied! ✓" : "Copy"}
            </button>
          </div>
          <button className="btn-primary" style={{ width:"100%" }}>
            <Ic n="send" s={14} c="white"/>Share Referral Link
          </button>
        </div>
      </div>
    </div>
  );
}
