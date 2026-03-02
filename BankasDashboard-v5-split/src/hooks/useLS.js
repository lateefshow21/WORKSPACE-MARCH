import { useState, useEffect } from "react";

function useLS(key,init){
  const[v,setV]=useState(()=>{try{const s=localStorage.getItem(key);return s?JSON.parse(s):init;}catch{return init;}});
  useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(v));}catch{};},[key,v]);
  return[v,setV];
}
function useCountUp(target){
  const[v,setV]=useState(0);
  useEffect(()=>{
    let start=null;
    const step=ts=>{if(!start)start=ts;const p=Math.min((ts-start)/1100,1);setV(Math.round(target*p));if(p<1)requestAnimationFrame(step);};
    const id=requestAnimationFrame(step);return()=>cancelAnimationFrame(id);
  },[target]);
  return v;
}


export { useLS, useCountUp };
