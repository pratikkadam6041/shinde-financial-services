import { env } from "cloudflare:workers";
import { getDb } from "@/db";
import { settings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getAccess, isSameOrigin } from "@/app/access";

export const dynamic = "force-dynamic";
export async function POST(request: Request) {
  if(!isSameOrigin(request))return Response.json({error:"Invalid request origin."},{status:403});
  if(Number(request.headers.get("content-length")||0)>4096)return Response.json({error:"Request is too large."},{status:413});
  const access=await getAccess();
  if(access.role!=="owner")return Response.json({error:"Live AI is available only to the owner during testing."},{status:403});
  const key = (env as unknown as { GEMINI_API_KEY?: string }).GEMINI_API_KEY;
  if (!key) return Response.json({error:"Live AI has not been configured."},{status:503});
  let body: {message?:unknown}; try {body=await request.json()} catch {return Response.json({error:"Invalid request."},{status:400})}
  if(typeof body.message!=="string" || !body.message.trim() || body.message.length>1000) return Response.json({error:"Enter a question of up to 1,000 characters."},{status:400});
  const row=(await getDb().select().from(settings).where(eq(settings.id,1)).limit(1))[0];
  const details=row ? {businessName:row.businessName,advisorName:row.advisorName,introduction:row.introduction,about:row.about,phone:row.phone,phoneAlt:row.phoneAlt,email:row.email,city:row.city,address:row.address} : {businessName:"Shinde Financial Services"};
  const instruction="You are the website guide for an insurance advisor. Be warm and concise. Help visitors use the site: learning corner, illustrative savings calculator and consultation request form. Only assert business details in the supplied data. Do not invent policy terms, premiums, returns, legal claims or guarantees. Do not provide personalized financial advice. When unsure, say so and suggest speaking with the advisor. Never ask for policy numbers, medical details or other sensitive information. If the visitor supplies sensitive information, ask them not to share it. Website data: "+JSON.stringify(details);
  try {
    const response=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":key},body:JSON.stringify({systemInstruction:{parts:[{text:instruction}]},contents:[{role:"user",parts:[{text:body.message.trim()}]}],generationConfig:{maxOutputTokens:256}})});
    if(!response.ok) return Response.json({error:"Live AI is temporarily unavailable."},{status:502});
    const result=await response.json() as {candidates?:Array<{content?:{parts?:Array<{text?:string}>}} >};
    const answer=result.candidates?.[0]?.content?.parts?.map(p=>p.text||"").join("").trim();
    if(!answer) return Response.json({error:"Live AI could not answer that question."},{status:502});
    return Response.json({answer});
  } catch {return Response.json({error:"Live AI is temporarily unavailable."},{status:502})}
}
