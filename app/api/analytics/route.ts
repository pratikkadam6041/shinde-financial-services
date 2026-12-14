import {env} from "cloudflare:workers";
import {getAccess,isSameOrigin} from "@/app/access";
import {indiaDay,recentDays} from "@/app/analytics";

export const dynamic="force-dynamic";
const headers={"Cache-Control":"private, no-store"};
export async function POST(request:Request){
  if(!isSameOrigin(request))return Response.json({error:"Invalid request origin."},{status:403,headers});
  if(Number(request.headers.get("content-length")||0)>1024)return Response.json({error:"Request too large."},{status:413,headers});
  let body:{token?:unknown};try{body=await request.json()}catch{return Response.json({error:"Invalid request."},{status:400,headers})}
  if(typeof body.token!=="string"||!/^[a-f0-9]{32}$/.test(body.token))return Response.json({error:"Invalid request."},{status:400,headers});
  const db=env.DB;if(!db)return Response.json({error:"Database unavailable."},{status:503,headers});
  const day=indiaDay();const bytes=new TextEncoder().encode(`${day}:${body.token}`);
  const digest=await crypto.subtle.digest("SHA-256",bytes);
  const hash=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,"0")).join("");
  const oldest=recentDays(day,31)[0];
  await db.batch([
    db.prepare("INSERT INTO analytics_daily (day,page_views) VALUES (?,1) ON CONFLICT(day) DO UPDATE SET page_views=page_views+1").bind(day),
    db.prepare("INSERT OR IGNORE INTO analytics_browsers (key,day) VALUES (?,?)").bind(`${day}:${hash}`,day),
    db.prepare("DELETE FROM analytics_browsers WHERE day < ?").bind(oldest),
  ]);
  return Response.json({ok:true},{headers});
}
export async function GET(){
  if((await getAccess()).role!=="owner")return Response.json({error:"Sign in as the website owner."},{status:403,headers});
  const db=env.DB;if(!db)return Response.json({error:"Database unavailable."},{status:503,headers});
  const day=indiaDay();const days=recentDays(day,14);const first=days[0];
  const [views,browsers,enquiries,plans,videos,allViews]=await Promise.all([
    db.prepare("SELECT day,page_views AS pageViews FROM analytics_daily WHERE day >= ? ORDER BY day").bind(first).all<{day:string;pageViews:number}>(),
    db.prepare("SELECT day,COUNT(*) AS browsers FROM analytics_browsers WHERE day >= ? GROUP BY day ORDER BY day").bind(first).all<{day:string;browsers:number}>(),
    db.prepare("SELECT COUNT(*) AS total FROM appointments").first<{total:number}>(),
    db.prepare("SELECT COUNT(*) AS total FROM plans WHERE published=1").first<{total:number}>(),
    db.prepare("SELECT last_sync_at AS lastSyncAt,last_error AS lastError FROM video_settings WHERE id=1").first<{lastSyncAt:string;lastError:string}>(),
    db.prepare("SELECT COALESCE(SUM(page_views),0) AS total FROM analytics_daily").first<{total:number}>(),
  ]);
  const history=days.map(d=>({day:d,pageViews:views.results.find(x=>x.day===d)?.pageViews||0,browsers:browsers.results.find(x=>x.day===d)?.browsers||0}));
  return Response.json({history,totalViews:allViews?.total||0,enquiries:enquiries?.total||0,publishedPlans:plans?.total||0,database:"connected",youtube:{lastSyncAt:videos?.lastSyncAt||"",lastError:videos?.lastError||""}},{headers});
}
