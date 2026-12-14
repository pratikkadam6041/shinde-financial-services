import { getDb } from "@/db";
import { managedVideos, settings, videoSettings } from "@/db/schema";
import { getAccess } from "@/app/access";
import { defaults } from "@/app/types";
import { shindeSource } from "@/app/shinde-source";
import { and, eq } from "drizzle-orm";
import { env } from "cloudflare:workers";
import { selectFeaturedShort } from "@/app/shorts";
import { isSameOrigin } from "@/app/access";
import { orderApprovedVideos } from "@/app/ranking";

export const dynamic = "force-dynamic";
const read = (xml:string,tag:string) => (xml.match(new RegExp("<"+tag+"[^>]*>([\\s\\S]*?)</"+tag+">"))?.[1]??"").replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#39;/g,"'");
async function context() {
  const db=getDb();const site=(await db.select().from(settings).where(eq(settings.id,1)).limit(1))[0];
  let config=(await db.select().from(videoSettings).where(eq(videoSettings.id,1)).limit(1))[0];
  if(!config){await db.insert(videoSettings).values({id:1}).onConflictDoNothing();config=(await db.select().from(videoSettings).where(eq(videoSettings.id,1)).limit(1))[0]}
  return {db,site,config,channel:site?.youtubeChannel||defaults.youtubeChannel};
}
async function isOwner(){return (await getAccess()).role==="owner"}
async function sync(ctx:Awaited<ReturnType<typeof context>>,force=false) {
  const {db,channel}=ctx;
  if(!/^(UC[A-Za-z0-9_-]{22}|@[A-Za-z0-9_.-]{3,30})$/.test(channel))return "Add a valid YouTube channel in Website Studio.";
  if(!force&&ctx.config.channel===channel&&Date.now()-Date.parse(ctx.config.lastSyncAt||"1970-01-01")<900000)return ctx.config.lastError;
  const stamp=new Date().toISOString();
  await db.update(videoSettings).set({lastSyncAt:stamp,channel}).where(eq(videoSettings.id,1));
  try {
    let id=channel;
    if(id.startsWith("@")){const r=await fetch("https://www.youtube.com/"+encodeURIComponent(id));if(!r.ok)throw Error();const html=await r.text();id=html.match(/"channelId":"(UC[A-Za-z0-9_-]{22})"/)?.[1]??"";if(!id)throw Error()}
    const response=await fetch("https://www.youtube.com/feeds/videos.xml?channel_id="+encodeURIComponent(id));
    if(!response.ok)throw Error();
    const xml=await response.text();
    if(!xml.includes("<feed"))throw Error();
    const entries=[...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(x=>({id:read(x[1],"yt:videoId"),title:read(x[1],"title"),publishedAt:read(x[1],"published")})).filter(v=>/^[\w-]{11}$/.test(v.id));
    if(!env.DB)throw Error("Database unavailable");
    const feedWrites=entries.map(v=>env.DB!.prepare("INSERT INTO managed_videos (id,channel,title,published_at,status,pinned,availability,seen_at,is_short,view_count) VALUES (?,?,?,?,?,0,'available',?,0,NULL) ON CONFLICT(id) DO UPDATE SET title=excluded.title,published_at=excluded.published_at,availability='available',seen_at=excluded.seen_at WHERE managed_videos.channel=excluded.channel").bind(v.id,channel,v.title,v.publishedAt,ctx.config.mode==="auto"?"visible":"pending",stamp));
    if(feedWrites.length)await env.DB.batch(feedWrites);
    if(channel==="UC1kKqQmdLM_C7RAwQznZUCw"){const seed=shindeSource.videos.map(v=>env.DB!.prepare("INSERT OR IGNORE INTO managed_videos (id,channel,title,published_at,status,pinned,availability,seen_at,is_short,view_count) VALUES (?,?,?,'','pending',0,'unknown',?,0,NULL)").bind(v.id,channel,v.title,stamp));await env.DB.batch(seed)}
    const all=await db.select().from(managedVideos).where(eq(managedVideos.channel,channel));
    const recent=new Set(entries.map(v=>v.id));
    const toCheck=all.filter(v=>!recent.has(v.id)&&(v.pinned||v.status==="visible"||v.availability==="unknown")).sort((a,b)=>a.seenAt.localeCompare(b.seenAt)).slice(0,5);
    const checked=await Promise.all(toCheck.map(async v=>{try{const response=await fetch("https://www.youtube.com/oembed?url="+encodeURIComponent("https://www.youtube.com/watch?v="+v.id)+"&format=json");return {id:v.id,state:response.ok?"available":response.status===404||response.status===410?"unavailable":null}}catch{return {id:v.id,state:null}}}));
    const checks=checked.filter(v=>v.state!==null).map(v=>env.DB!.prepare("UPDATE managed_videos SET availability=?,seen_at=? WHERE id=? AND channel=?").bind(v.state,stamp,v.id,channel));if(checks.length)await env.DB.batch(checks);
    const key=(env as unknown as {YOUTUBE_API_KEY?:string}).YOUTUBE_API_KEY;
    await db.update(videoSettings).set({rankingComplete:false}).where(eq(videoSettings.id,1));
    if(key&&env.DB){
      try {
        const api=async(path:string,params:Record<string,string>)=>{const url=new URL("https://www.googleapis.com/youtube/v3/"+path);for(const [k,v] of Object.entries(params))url.searchParams.set(k,v);url.searchParams.set("key",key);const r=await fetch(url.toString());if(!r.ok)throw Error("YouTube API request failed");return await r.json()};
        const channels=await api("channels",{part:"contentDetails",id}) as {items?:Array<{contentDetails?:{relatedPlaylists?:{uploads?:string}}}>};
        const playlist=channels.items?.[0]?.contentDetails?.relatedPlaylists?.uploads;if(!playlist)throw Error("Uploads playlist not found");
        const ids:string[]=[];let next="";let pages=0;
        do{const params:Record<string,string>={part:"contentDetails",playlistId:playlist,maxResults:"50"};if(next)params.pageToken=next;const page=await api("playlistItems",params) as {items?:Array<{contentDetails?:{videoId?:string}}>;nextPageToken?:string};for(const item of page.items||[]){const video=item.contentDetails?.videoId;if(video&&/^[\w-]{11}$/.test(video))ids.push(video)}next=page.nextPageToken||"";pages++}while(next&&pages<10);
        if(next)throw Error("Channel exceeds the current scan limit");
        await db.update(managedVideos).set({viewCount:null}).where(eq(managedVideos.channel,channel));
        for(let offset=0;offset<ids.length;offset+=50){
          const result=await api("videos",{part:"snippet,statistics,status",id:ids.slice(offset,offset+50).join(",")}) as {items?:Array<{id:string;snippet?:{title?:string;publishedAt?:string};status?:{privacyStatus?:string};statistics?:{viewCount?:string}} >};
          const queries=(result.items||[]).filter(v=>v.status?.privacyStatus==="public").map(v=>{const n=Number(v.statistics?.viewCount);return env.DB!.prepare("INSERT INTO managed_videos (id,channel,title,published_at,status,pinned,availability,seen_at,is_short,view_count) VALUES (?,?,?,?,?,0,'available',?,0,?) ON CONFLICT(id) DO UPDATE SET title=excluded.title,published_at=excluded.published_at,view_count=excluded.view_count,availability='available' WHERE managed_videos.channel=excluded.channel").bind(v.id,channel,v.snippet?.title||"Video",v.snippet?.publishedAt||"",ctx.config.mode==="auto"?"visible":"pending",stamp,Number.isSafeInteger(n)&&n>=0?n:null)});
          if(queries.length)await env.DB.batch(queries);
        }
        await db.update(videoSettings).set({rankingComplete:true}).where(eq(videoSettings.id,1));
      }catch{await db.update(videoSettings).set({rankingComplete:false}).where(eq(videoSettings.id,1))}
    }
    await db.update(videoSettings).set({lastError:""}).where(eq(videoSettings.id,1));return "";
  }catch{const error="Could not refresh YouTube. Previously saved videos are unchanged.";await db.update(videoSettings).set({lastError:error}).where(eq(videoSettings.id,1));return error}
}
export async function GET(request:Request){
  const ctx=await context();const admin=new URL(request.url).searchParams.get("admin")==="1";
  if(admin&&!await isOwner())return Response.json({error:"Sign in as the website owner."},{status:403});
  const error=await sync(ctx);
  const items=await ctx.db.select().from(managedVideos).where(eq(managedVideos.channel,ctx.channel));
  items.sort((a,b)=>Number(b.pinned)-Number(a.pinned)||b.publishedAt.localeCompare(a.publishedAt));
  const config=(await ctx.db.select().from(videoSettings).where(eq(videoSettings.id,1)).limit(1))[0];
  const featured=selectFeaturedShort(config.rankingComplete?items:items.map(v=>({...v,viewCount:null})),config.featureMode,config.featuredId,Date.now());
  const statsConfigured=!!(env as unknown as {YOUTUBE_API_KEY?:string}).YOUTUBE_API_KEY;
  return Response.json({videos:admin?items:orderApprovedVideos(items,config.rankingComplete),featured,rankingComplete:config.rankingComplete,featureMode:admin?config.featureMode:undefined,featuredId:admin?config.featuredId:undefined,statsConfigured:admin?statsConfigured:undefined,mode:config.mode,pending:admin?items.filter(v=>v.status==="pending").length:undefined,lastSyncAt:config.lastSyncAt,error},admin?{headers:{"Cache-Control":"private, no-store"}}:undefined);
}
export async function POST(request:Request){
  if(!isSameOrigin(request))return Response.json({error:"Invalid request origin."},{status:403});
  const ctx=await context();if(!await isOwner())return Response.json({error:"Sign in as the website owner."},{status:403});
  let input:Record<string,unknown>;try{input=await request.json()}catch{return Response.json({error:"Invalid request."},{status:400})}
  if(input.action==="sync"){const error=await sync(ctx,true);return Response.json({ok:!error,error})}
  if(input.action==="mode"){if(input.mode!=="review"&&input.mode!=="auto")return Response.json({error:"Invalid publishing mode."},{status:400});await ctx.db.update(videoSettings).set({mode:input.mode}).where(eq(videoSettings.id,1));return Response.json({ok:true})}
  if(input.action==="featureAuto"){await ctx.db.update(videoSettings).set({featureMode:"auto",featuredId:""}).where(eq(videoSettings.id,1));return Response.json({ok:true})}
  if(typeof input.id!=="string"||!/^[\w-]{11}$/.test(input.id))return Response.json({error:"Invalid video."},{status:400});
  const rows=await ctx.db.select().from(managedVideos).where(and(eq(managedVideos.id,input.id),eq(managedVideos.channel,ctx.channel))).limit(1);
  if(!rows.length)return Response.json({error:"Video not found."},{status:404});
  if(input.action==="markShort"||input.action==="unmarkShort"){await ctx.db.update(managedVideos).set({isShort:input.action==="markShort"}).where(eq(managedVideos.id,input.id));return Response.json({ok:true})}
  if(input.action==="showFeature"){
    if(rows[0].availability!=="available")return Response.json({error:"YouTube availability has not been confirmed for this video."},{status:400});
    if(!env.DB)return Response.json({error:"Database unavailable."},{status:503});
    await env.DB.batch([env.DB.prepare("UPDATE managed_videos SET is_short=1,status='visible' WHERE id=? AND channel=?").bind(input.id,ctx.channel),env.DB.prepare("UPDATE video_settings SET feature_mode='manual',featured_id=? WHERE id=1").bind(input.id)]);
    return Response.json({ok:true});
  }
  if(input.action==="feature"){if(!rows[0].isShort||rows[0].status!=="visible"||rows[0].availability!=="available")return Response.json({error:"First mark this as a Short and show it on the website."},{status:400});await ctx.db.update(videoSettings).set({featureMode:"manual",featuredId:input.id}).where(eq(videoSettings.id,1));return Response.json({ok:true})}
  if(input.action==="show"||input.action==="hide"){await ctx.db.update(managedVideos).set({status:input.action==="show"?"visible":"hidden"}).where(eq(managedVideos.id,input.id))}
  else if(input.action==="pin"||input.action==="unpin"){await ctx.db.update(managedVideos).set({pinned:input.action==="pin",...(input.action==="pin"?{status:"visible"}:{})}).where(eq(managedVideos.id,input.id))}
  else return Response.json({error:"Invalid action."},{status:400});
  return Response.json({ok:true});
}
