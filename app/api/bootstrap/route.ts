import {env} from "cloudflare:workers";
import {getAccess,isSameOrigin} from "@/app/access";
import {defaults} from "@/app/types";
import {licPlanExamples} from "@/app/lic-plan-examples";

export const dynamic="force-dynamic";
export async function POST(request:Request){
  if(!isSameOrigin(request))return Response.json({error:"Invalid request origin."},{status:403});
  const access=await getAccess();
  if(access.role!=="owner"||!access.user)return Response.json({error:"Not authorized."},{status:403});
  if(access.configured)return Response.json({ok:true});
  if((env as unknown as {REVIEW_BOOTSTRAP?:string}).REVIEW_BOOTSTRAP!=="1")return Response.json({error:"Initial setup is not enabled."},{status:403});
  const db=env.DB;if(!db)return Response.json({error:"Database unavailable."},{status:503});
  const now=new Date().toISOString();
  const profile=db.prepare("INSERT OR IGNORE INTO settings (id,owner_id,business_name,advisor_name,headline,introduction,phone,phone_alt,email,city,address,about,experience,customers_served,youtube_channel,instagram,linkedin,twitter,whatsapp,meeting_url,theme,updated_at) VALUES (1,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)").bind(access.user.userId,defaults.businessName,defaults.advisorName,defaults.headline,defaults.introduction,defaults.phone,defaults.phoneAlt,defaults.email,defaults.city,defaults.address,defaults.about,defaults.experience,defaults.customersServed,defaults.youtubeChannel,defaults.instagram,defaults.linkedin,defaults.twitter,defaults.whatsapp,defaults.meetingUrl,defaults.theme,now);
  const items=licPlanExamples.map(plan=>db.prepare("INSERT OR IGNORE INTO plans (source_key,title,category,summary,description,official_url,video_url,published,created_at,updated_at) VALUES (?,?,?,?,?,?,'',1,?,?)").bind(plan.sourceKey,plan.title,plan.category,plan.summary,plan.description,plan.officialUrl,now,now));
  await db.batch([profile,...items]);
  return Response.json({ok:true});
}
