export type LicResult={title:string;category:string;planNumber:string;uin:string;officialUrl:string};
export const LIC_LISTINGS=[
  ['Endowment','https://licindia.in/endowment-plans'],['Whole life','https://licindia.in/whole-life-plans'],
  ['Money back','https://licindia.in/money-back-plans'],['Term insurance','https://licindia.in/term-assurance-plans'],
  ['Retirement','https://licindia.in/pension-plan'],['Unit linked','https://licindia.in/unit-linked-plans'],
  ['Health insurance','https://licindia.in/health-insurance-plans'],['Micro insurance','https://licindia.in/micro-insurance-plans'],
] as const;
function clean(input:string){return input.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,' ').replace(/<[^>]*>/g,' ').replace(/&#(x[\da-f]+|\d+);/gi,(_,n:string)=>{const x=n[0].toLowerCase()==='x'?parseInt(n.slice(1),16):parseInt(n,10);return Number.isFinite(x)&&x>=32&&x<=0x10ffff?String.fromCodePoint(x):' '}).replace(/&(?:amp|#38);/gi,'&').replace(/&(?:apos|#39);/gi,"'").replace(/&(?:quot|#34);/gi,'"').replace(/&nbsp;/gi,' ').replace(/\s+/g,' ').trim()}
export function parseLicListing(html:string,category:string):LicResult[]{
  const results:LicResult[]=[];
  for(const row of html.match(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi)||[]){
    const cells=[...row.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(m=>m[1]);if(cells.length<4)continue;
    const link=/<a\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/i.exec(cells[1]);if(!link)continue;
    const title=clean(link[2]),planNumber=clean(cells[2]),uin=clean(cells[3]);if(!title||!/^\d{3,4}$/.test(planNumber)||!/^512[A-Z]\d{3}V\d{2}$/i.test(uin))continue;
    try{const url=new URL(link[1].replace(/&amp;/g,'&'),'https://licindia.in');if(url.protocol!=='https:'||!['licindia.in','www.licindia.in','web.licindia.in'].includes(url.hostname))continue;results.push({title,category,planNumber,uin,officialUrl:url.href})}catch{}
  }
  return results;
}
export function matchLicPlans(plans:LicResult[],query:string){const terms=query.toLowerCase().replace(/[^a-z0-9]+/g,' ').split(/\s+/).filter(x=>x&&!['lic','plan','plans'].includes(x));if(!terms.length)return [];return plans.filter(p=>{const text=`${p.title} ${p.planNumber} ${p.uin}`.toLowerCase();return terms.every(term=>text.includes(term))}).slice(0,20)}
