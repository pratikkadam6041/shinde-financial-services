export type ShortCandidate = {id:string;status:string;availability:string;isShort:boolean;viewCount:number|null;publishedAt:string};
export function selectFeaturedShort<T extends ShortCandidate>(videos:T[],mode:string,manualId:string,now:number) {
  const allowed=videos.filter(v=>v.isShort&&v.status==="visible"&&v.availability==="available");
  if(mode==="manual"){const selected=allowed.find(v=>v.id===manualId);return selected?{video:selected,reason:"selected"}:null}
  const recent=allowed.filter(v=>{const time=Date.parse(v.publishedAt);return Number.isFinite(time)&&time<=now&&now-time<7*86400000}).sort((a,b)=>Date.parse(b.publishedAt)-Date.parse(a.publishedAt));
  if(recent.length)return {video:recent[0],reason:"new"};
  const ranked=allowed.filter(v=>v.viewCount!==null).sort((a,b)=>(b.viewCount??0)-(a.viewCount??0));
  if(ranked.length)return {video:ranked[0],reason:"popular"};
  const latest=allowed.filter(v=>Number.isFinite(Date.parse(v.publishedAt))).sort((a,b)=>Date.parse(b.publishedAt)-Date.parse(a.publishedAt));
  return latest.length?{video:latest[0],reason:"recent"}:null;
}
