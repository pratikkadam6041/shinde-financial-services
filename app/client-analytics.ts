const OPT_OUT="shinde_analytics_opt_out";
const TOKEN="shinde_analytics_day_token";
function privacyRequested(){return navigator.doNotTrack==="1"||(navigator as Navigator & {globalPrivacyControl?:boolean}).globalPrivacyControl===true}
export function analyticsOptedOut(){try{return localStorage.getItem(OPT_OUT)==="1"}catch{return true}}
export function setAnalyticsOptOut(value:boolean){localStorage.setItem(OPT_OUT,value?"1":"0");if(value)localStorage.removeItem(TOKEN)}
export function recordAnonymousView(){
  try{
    if(privacyRequested()||analyticsOptedOut()||!crypto.getRandomValues)return;
    const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());
    const date=["year","month","day"].map(k=>parts.find(p=>p.type===k)?.value).join("-");
    let stored=localStorage.getItem(TOKEN)||"";
    if(!stored.startsWith(date+":")){const bytes=crypto.getRandomValues(new Uint8Array(16));stored=date+":"+Array.from(bytes,b=>b.toString(16).padStart(2,"0")).join("");localStorage.setItem(TOKEN,stored)}
    void fetch("/api/analytics",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({token:stored.slice(date.length+1)}),keepalive:true}).catch(()=>{});
  }catch{/* Analytics must never interrupt a visit. */}
}
