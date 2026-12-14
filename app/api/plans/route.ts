import {getDb} from "@/db";
import {plans} from "@/db/schema";
import {getAccess,isSameOrigin} from "@/app/access";
import {desc,eq} from "drizzle-orm";
import {shindeSource} from "@/app/shinde-source";
import {licPlanExamples} from "@/app/lic-plan-examples";

export const dynamic="force-dynamic";
const privateHeaders={"Cache-Control":"private, no-store"};
const oldVideos=["CNX0iuiKYNA","x2u--X5Zvuw","cD9B8-aFuRo",""];
export async function GET(request:Request){
  const admin=new URL(request.url).searchParams.get("admin")==="1";
  if(admin&&(await getAccess()).role!=="owner")return Response.json({error:"Sign in as the website owner."},{status:403,headers:privateHeaders});
  const query=getDb().select().from(plans);
  const items=admin?await query.orderBy(desc(plans.id)).limit(100):await query.where(eq(plans.published,true)).orderBy(desc(plans.id)).limit(100);
  return Response.json({plans:items},{headers:privateHeaders});
}
export async function POST(request:Request){
  if(!isSameOrigin(request))return Response.json({error:"Invalid request origin."},{status:403});
  if((await getAccess()).role!=="owner")return Response.json({error:"Sign in as the website owner."},{status:403});
  if(Number(request.headers.get("content-length")||0)>20000)return Response.json({error:"Request is too large."},{status:413});
  let input:Record<string,unknown>;try{input=await request.json()}catch{return Response.json({error:"Invalid request."},{status:400})}
  const db=getDb();const now=new Date().toISOString();
  if(input.action==="import-lic-examples"){
    for(const plan of licPlanExamples)await db.insert(plans).values({...plan,videoUrl:"",published:true,createdAt:now,updatedAt:now}).onConflictDoNothing({target:plans.sourceKey});
    return Response.json({ok:true});
  }
  if(input.action==="import-original"){
    for(let i=0;i<oldVideos.length;i++)await db.insert(plans).values({sourceKey:`original-retirement-${i+1}`,title:`Retire Rich — Plan ${i+1}`,category:"Retirement",summary:"A retirement plan listed on the previous website. Review the details before publishing.",description:"",officialUrl:"",videoUrl:oldVideos[i]?`https://www.youtube.com/watch?v=${oldVideos[i]}`:"",published:false,createdAt:now,updatedAt:now}).onConflictDoNothing({target:plans.sourceKey});
    await db.insert(plans).values({sourceKey:"original-jeevan-utsav",title:"LIC Jeevan Utsav",category:"Life insurance",summary:"A plan mentioned on the previous website. Check current availability and terms before publishing.",description:"",officialUrl:shindeSource.licBrochure,videoUrl:"https://www.youtube.com/watch?v=NIWK5bvvDcE",published:false,createdAt:now,updatedAt:now}).onConflictDoNothing({target:plans.sourceKey});
    return Response.json({ok:true});
  }
  const id=typeof input.id==="number"&&Number.isSafeInteger(input.id)&&input.id>0?input.id:null;
  if(input.action==="unpublish"||input.action==="publish"||input.action==="delete"){
    if(!id)return Response.json({error:"Choose a plan."},{status:400});
    const found=await db.select({id:plans.id}).from(plans).where(eq(plans.id,id)).limit(1);
    if(!found.length)return Response.json({error:"Plan not found."},{status:404});
    if(input.action==="delete")await db.delete(plans).where(eq(plans.id,id));
    else await db.update(plans).set({published:input.action==="publish",updatedAt:now}).where(eq(plans.id,id));return Response.json({ok:true});
  }
  const read=(key:string,max:number)=>typeof input[key]==="string"?String(input[key]).trim().slice(0,max):"";
  const title=read("title",150),category=read("category",80),summary=read("summary",400),description=read("description",10000),officialUrl=read("officialUrl",2000),videoUrl=read("videoUrl",2000);
  if(!title||!category||!summary)return Response.json({error:"Add a plan name, category and short summary."},{status:400});
  for(const value of [officialUrl,videoUrl])if(value){try{const url=new URL(value);if(url.protocol!=="https:")throw Error()}catch{return Response.json({error:"Links must be valid HTTPS URLs."},{status:400})}}
  const value={title,category,summary,description,officialUrl,videoUrl,published:input.published===true,updatedAt:now};
  if(id){const found=await db.select({id:plans.id}).from(plans).where(eq(plans.id,id)).limit(1);if(!found.length)return Response.json({error:"Plan not found."},{status:404});await db.update(plans).set(value).where(eq(plans.id,id));}
  else await db.insert(plans).values({...value,createdAt:now});
  return Response.json({ok:true});
}
