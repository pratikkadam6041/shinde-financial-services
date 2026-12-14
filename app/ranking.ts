export type RankableVideo={id:string;status:string;availability:string;pinned:boolean;viewCount:number|null;publishedAt:string};
/** Pins override ranking; only approved, available content is considered. */
export function orderApprovedVideos<T extends RankableVideo>(videos:T[],rankingComplete:boolean):T[]{
  return videos.filter(v=>v.status==="visible"&&v.availability==="available").sort((a,b)=>Number(b.pinned)-Number(a.pinned)||(rankingComplete?(b.viewCount??-1)-(a.viewCount??-1):0)||b.publishedAt.localeCompare(a.publishedAt));
}
