"use client";
import {useState} from "react";

export function LoginForm(){
  const [email,setEmail]=useState("");const [pin,setPin]=useState("");const [error,setError]=useState("");const [busy,setBusy]=useState(false);
  async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);setError("");try{const r=await fetch("/api/owner/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,pin})});const result=await r.json().catch(()=>null) as {ok?:boolean;error?:string}|null;if(!r.ok||!result?.ok)throw Error(result?.error||"Unable to sign in right now. Please try again.");window.location.assign("/?studio=1")}catch(err){setError(err instanceof TypeError?"Could not connect. Please check your internet connection and try again.":err instanceof Error?err.message:"Unable to sign in right now. Please try again.");setPin("")}finally{setBusy(false)}}
  return <form className="owner-login-form" onSubmit={submit}><label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="username" required/></label><label>8-digit PIN<input type="password" inputMode="numeric" pattern="[0-9]{8}" maxLength={8} value={pin} onChange={e=>setPin(e.target.value.replace(/\D/g,"").slice(0,8))} autoComplete="current-password" required/></label><p role="alert">{error}</p><button className="button primary" type="submit" disabled={busy}>{busy?"Signing in…":"Sign in to Studio"}</button></form>;
}
