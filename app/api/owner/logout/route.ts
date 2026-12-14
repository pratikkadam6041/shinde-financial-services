import {isSameOrigin} from "@/app/access";
import {OWNER_COOKIE} from "@/app/owner-auth";
export const dynamic="force-dynamic";
export async function POST(request:Request){
  if(!isSameOrigin(request))return Response.json({error:"Invalid request."},{status:403});
  const secure=process.env.NODE_ENV!=="development"?"; Secure":"";
  return Response.json({ok:true},{headers:{"Cache-Control":"no-store","Set-Cookie":`${OWNER_COOKIE}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0${secure}`}});
}
