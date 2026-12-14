import { getDb } from "@/db";
import { appointments, settings } from "@/db/schema";
import { getAccess } from "@/app/access";
import { desc, eq } from "drizzle-orm";
import { isSameOrigin } from "@/app/access";

export const dynamic = "force-dynamic";
export async function GET() {
  const access=await getAccess();
  const db=getDb();
  if (access.role!=="owner") return Response.json({ error: "Not authorized." }, { status: 403 });
  return Response.json(await db.select().from(appointments).orderBy(desc(appointments.id)).limit(100), {headers:{"Cache-Control":"private, no-store"}});
}
export async function POST(req: Request) {
  if(!isSameOrigin(req))return Response.json({error:"Invalid request origin."},{status:403});
  if(Number(req.headers.get("content-length")||0)>4096)return Response.json({error:"Request is too large."},{status:413});
  let body: Record<string, unknown>; try { body = await req.json(); } catch { return Response.json({ error: "Invalid request." }, { status: 400 }); }
  const s = (k: string, n: number) => typeof body[k] === "string" ? String(body[k]).trim().slice(0,n) : "";
  const data = { name: s("name",100), phone: s("phone",30), topic: s("topic",100), date: s("date",10), note: s("note",500), status:"new", createdAt:new Date().toISOString() };
  if (!data.name || !/^[+\d ()-]{7,25}$/.test(data.phone) || !/^\d{4}-\d{2}-\d{2}$/.test(data.date)) return Response.json({ error:"Please enter your name, a valid phone number and preferred date." }, {status:400});
  await getDb().insert(appointments).values(data);
  return Response.json({ok:true}, {status:201});
}
