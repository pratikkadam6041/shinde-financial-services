import {env} from "cloudflare:workers";
import {isSameOrigin} from "@/app/access";
import {createOwnerToken,OWNER_COOKIE,SESSION_SECONDS,verifyPin} from "@/app/owner-auth";

export const dynamic="force-dynamic";
const privateHeaders={"Cache-Control":"no-store"};
export async function POST(request:Request){
  if(!isSameOrigin(request))return Response.json({error:"Invalid request."},{status:403,headers:privateHeaders});
  if(Number(request.headers.get("content-length")||0)>1024)return Response.json({error:"Invalid request."},{status:400,headers:privateHeaders});
  let input:{email?:unknown;pin?:unknown};try{input=await request.json()}catch{return Response.json({error:"Invalid request."},{status:400,headers:privateHeaders})}
  const config=env as unknown as {OWNER_LOGIN_EMAIL?:string;OWNER_PIN_HASH?:string;OWNER_SESSION_KEY?:string};
  const db=env.DB;if(!db||!config.OWNER_LOGIN_EMAIL||!config.OWNER_PIN_HASH||!config.OWNER_SESSION_KEY)return Response.json({error:"Owner sign-in is not configured."},{status:503,headers:privateHeaders});
  const now=Date.now(),windowMs=15*60*1000;
  const limit=await db.prepare("INSERT INTO owner_login_throttle (id,window_start,attempts) VALUES (1,?,1) ON CONFLICT(id) DO UPDATE SET attempts=CASE WHEN window_start <= ? THEN 1 ELSE attempts+1 END,window_start=CASE WHEN window_start <= ? THEN ? ELSE window_start END RETURNING attempts,window_start AS windowStart").bind(now,now-windowMs,now-windowMs,now).first<{attempts:number;windowStart:number}>();
  if(!limit||limit.attempts>5)return Response.json({error:"Too many attempts. Please wait 15 minutes and try again."},{status:429,headers:privateHeaders});
  const email=typeof input.email==="string"?input.email.trim().toLowerCase():"";const pin=typeof input.pin==="string"?input.pin:"";
  const correct=await verifyPin(pin,config.OWNER_PIN_HASH);
  if(email!==config.OWNER_LOGIN_EMAIL.trim().toLowerCase()||!correct)return Response.json({error:"Email or PIN is incorrect."},{status:401,headers:privateHeaders});
  await db.prepare("DELETE FROM owner_login_throttle WHERE id=1").run();
  const token=await createOwnerToken(config.OWNER_SESSION_KEY);
  const secure=process.env.NODE_ENV!=="development"?"; Secure":"";
  return Response.json({ok:true},{headers:{...privateHeaders,"Set-Cookie":`${OWNER_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${SESSION_SECONDS}${secure}`}});
}
