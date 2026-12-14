import { getDb } from "@/db";
import { articles, settings } from "@/db/schema";
import { getAccess } from "@/app/access";
import { desc, eq } from "drizzle-orm";
import { isSameOrigin } from "@/app/access";

export const dynamic = "force-dynamic";
async function owner() {
  return (await getAccess()).role==="owner";
}
export async function GET(request: Request) {
  const admin = new URL(request.url).searchParams.get("admin") === "1";
  if (admin && !await owner()) return Response.json({error:"Sign in as the website owner to manage updates."},{status:403});
  const query=getDb().select().from(articles);
  const data=admin ? await query.orderBy(desc(articles.id)).limit(100) : await query.where(eq(articles.published,true)).orderBy(desc(articles.id)).limit(50);
  return Response.json({articles:data},admin?{headers:{"Cache-Control":"private, no-store"}}:undefined);
}
export async function POST(request: Request) {
  if(!isSameOrigin(request))return Response.json({error:"Invalid request origin."},{status:403});
  if (!await owner()) return Response.json({error:"Sign in as the website owner to manage updates."},{status:403});
  let input:Record<string,unknown>; try { input=await request.json() } catch { return Response.json({error:"Invalid request."},{status:400}) }
  const title=typeof input.title==="string"?input.title.trim().slice(0,150):"";
  const summary=typeof input.summary==="string"?input.summary.trim().slice(0,400):"";
  const body=typeof input.body==="string"?input.body.trim().slice(0,12000):"";
  const published=input.published===true;
  const id=typeof input.id==="number"&&Number.isSafeInteger(input.id)&&input.id>0?input.id:null;
  if(!title||!summary||!body) return Response.json({error:"Add a title, summary and article text."},{status:400});
  const db=getDb(); const now=new Date().toISOString();
  if(id){const rows=await db.select({id:articles.id}).from(articles).where(eq(articles.id,id)).limit(1);if(!rows.length)return Response.json({error:"Update not found."},{status:404});await db.update(articles).set({title,summary,body,published,updatedAt:now}).where(eq(articles.id,id));}
  else await db.insert(articles).values({title,summary,body,published,createdAt:now,updatedAt:now});
  return Response.json({ok:true});
}
