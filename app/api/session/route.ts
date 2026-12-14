import {getAccess} from "@/app/access";
export const dynamic="force-dynamic";
export async function GET(){const access=await getAccess();return Response.json({role:access.role,configured:access.configured},{headers:{"Cache-Control":"no-store"}})}
