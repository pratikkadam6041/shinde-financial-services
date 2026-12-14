import {getAccess} from "@/app/access";
import {redirect} from "next/navigation";
import {LoginForm} from "./login-form";
export const dynamic="force-dynamic";
export default async function AdminPage(){
  const access=await getAccess();
  if(access.role==="owner")redirect("/?studio=1");
  return <main className="owner-login-page"><a href="/" className="text-link">← Back to website</a><h1>Website Studio</h1><p>Sign in to manage Shinde Financial Services.</p><LoginForm/></main>;
}
