import { env } from "cloudflare:workers";
import { headers } from "next/headers";
import { getDb } from "@/db";
import { settings } from "@/db/schema";
import { eq } from "drizzle-orm";
import {cookieValue,OWNER_COOKIE,verifyOwnerToken} from "@/app/owner-auth";

export async function getAccess() {
  const site=(await getDb().select({ownerId:settings.ownerId}).from(settings).where(eq(settings.id,1)).limit(1))[0];
  const config=env as unknown as {OWNER_LOGIN_EMAIL?:string;OWNER_SESSION_KEY?:string};
  const token=cookieValue((await headers()).get("cookie"),OWNER_COOKIE);
  if(!config.OWNER_LOGIN_EMAIL||!config.OWNER_SESSION_KEY||!await verifyOwnerToken(token,config.OWNER_SESSION_KEY))return {role:"visitor" as const,user:null,configured:!!site};
  return {role:"owner" as const,user:{userId:"studio-owner",email:config.OWNER_LOGIN_EMAIL},configured:!!site};
}
export function isSameOrigin(request:Request) {
  const origin=request.headers.get("origin");
  if(!origin)return false;
  try{return new URL(origin).origin===new URL(request.url).origin}catch{return false}
}
