import {getAccess} from '@/app/access';
import {LIC_LISTINGS,parseLicListing,matchLicPlans} from '@/app/lic-search';
export const dynamic='force-dynamic';
export async function GET(request:Request){
  const headers={'Cache-Control':'private, no-store'};
  if((await getAccess()).role!=='owner')return Response.json({error:'Sign in to search for plans.'},{status:403,headers});
  const query=new URL(request.url).searchParams.get('q')?.trim()||'';
  if(query.length<3||query.length>100)return Response.json({error:'Enter at least three characters of the plan name or plan number.'},{status:400,headers});
  const settled=await Promise.allSettled(LIC_LISTINGS.map(async ([category,url])=>{const response=await fetch(url,{signal:AbortSignal.timeout(10000),headers:{'Accept':'text/html'}});if(!response.ok)throw Error('LIC listing unavailable');const html=await response.text();const parsed=parseLicListing(html,category);if(!parsed.length)throw Error('LIC listing could not be read');return parsed}));
  const available=settled.filter((x):x is PromiseFulfilledResult<ReturnType<typeof parseLicListing>>=>x.status==='fulfilled');
  if(!available.length)return Response.json({error:'LIC listings are temporarily unavailable. Please try again later.'},{status:503,headers});
  const unique=new Map(available.flatMap(x=>x.value).map(x=>[x.uin,x]));
  return Response.json({results:matchLicPlans([...unique.values()],query),partial:available.length<LIC_LISTINGS.length},{headers});
}
