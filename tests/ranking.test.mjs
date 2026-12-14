import test from "node:test";
import assert from "node:assert/strict";
import {orderApprovedVideos} from "../app/ranking.ts";
const v=(id,viewCount,extra={})=>({id,viewCount,status:"visible",availability:"available",pinned:false,publishedAt:"2026-01-01",...extra});
test("ranks approved videos by views but keeps pins first",()=>{
  const result=orderApprovedVideos([v("a",20),v("b",100),v("p",1,{pinned:true})],true);
  assert.deepEqual(result.map(x=>x.id),["p","b","a"]);
});
test("never ranks hidden, pending, or unavailable content",()=>{
  const result=orderApprovedVideos([v("hidden",500,{status:"hidden"}),v("pending",400,{status:"pending"}),v("gone",300,{availability:"unavailable"}),v("ok",1)],true);
  assert.deepEqual(result.map(x=>x.id),["ok"]);
});
test("when ranking is unavailable, newest eligible video is first",()=>{
  const result=orderApprovedVideos([v("older",100,{publishedAt:"2026-01-01"}),v("newer",1,{publishedAt:"2026-11-01"})],false);
  assert.deepEqual(result.map(x=>x.id),["newer","older"]);
});
