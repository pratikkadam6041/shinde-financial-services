import { getDb } from "@/db";
import { settings } from "@/db/schema";
import { getAccess, isSameOrigin } from "@/app/access";
import { defaults, type SiteSettings } from "@/app/types";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";
const noStore={"Cache-Control":"no-store"};
const fields = Object.keys(defaults) as (keyof SiteSettings)[];
export async function GET() {
  const rows = await getDb().select().from(settings).where(eq(settings.id, 1)).limit(1);
  if (!rows[0]) return Response.json({ configured: false, settings: defaults },{headers:noStore});
  const safe = Object.fromEntries(fields.map((field) => [field, rows[0][field]]));
  return Response.json({ configured: true, settings: safe },{headers:noStore});
}
export async function POST(request: Request) {
  if(!isSameOrigin(request))return Response.json({error:"Invalid request origin."},{status:403});
  const access=await getAccess(); const user=access.user;
  if (!user) return Response.json({ error: "Please sign in." }, { status: 401 });
  if(access.role!=="owner")return Response.json({error:"You do not have permission to edit this site."},{status:403});
  const db = getDb();
  const rows = await db.select().from(settings).where(eq(settings.id, 1)).limit(1);
  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return Response.json({ error: "Invalid request." }, { status: 400 }); }
  const data = Object.fromEntries(fields.map((field) => [field, typeof body[field] === "string" ? String(body[field]).trim().slice(0, field === "introduction" || field === "about" ? 1200 : 250) : ""])) as SiteSettings;
  if (!data.businessName || !data.advisorName || !data.headline || !data.introduction) return Response.json({ error: "Business name, advisor name, headline and introduction are required." }, { status: 400 });
  if (data.youtubeChannel && !/^(UC[A-Za-z0-9_-]{22}|@[A-Za-z0-9_.-]{3,30})$/.test(data.youtubeChannel)) return Response.json({ error: "Enter a YouTube channel ID or @handle, or leave it empty." }, { status: 400 });
  if (!["auto","summer","winter","finance","classic"].includes(data.theme)) return Response.json({ error: "Invalid theme." }, { status: 400 });
  for (const url of [data.instagram, data.linkedin, data.twitter, data.whatsapp, data.meetingUrl]) if (url) { try { const u = new URL(url); if (u.protocol !== "https:") throw new Error(); } catch { return Response.json({ error: "Links must be valid HTTPS URLs." }, { status: 400 }); } }
  const value = { ...data, id: 1, ownerId: rows[0]?.ownerId ?? user.userId, updatedAt: new Date().toISOString() };
  if (rows[0]) await db.update(settings).set(value).where(eq(settings.id, 1)); else await db.insert(settings).values(value);
  return Response.json({ ok: true });
}
