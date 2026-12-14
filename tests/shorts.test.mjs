import test from "node:test";
import assert from "node:assert/strict";
import {selectFeaturedShort} from "../app/shorts.ts";
const now=Date.parse("2026-12-03T12:00:00Z");
const video=(id,date,count,extra={})=>({id,publishedAt:date,viewCount:count,isShort:true,status:"visible",availability:"available",...extra});
test("newest approved Short within seven days comes first",()=>{
 const list=[video("old","2026-10-01",1000),video("new","2026-12-01",5)];
 assert.deepEqual(selectFeaturedShort(list,"auto","",now),{video:list[1],reason:"new"});
});
test("after seven days highest viewed approved Short wins",()=>{
 const list=[video("a","2026-10-01",100),video("b","2026-11-01",900)];
 assert.equal(selectFeaturedShort(list,"auto","",now).video.id,"b");
});
test("hidden, pending and unavailable content is never featured",()=>{
 const list=[video("hidden","2026-12-02",100,{status:"hidden"}),video("pending","2026-12-02",200,{status:"pending"}),video("gone","2026-12-02",300,{availability:"unavailable"})];
 assert.equal(selectFeaturedShort(list,"auto","",now),null);
 assert.equal(selectFeaturedShort(list,"manual","hidden",now),null);
});
test("manual selection and missing view counts are handled honestly",()=>{
 const list=[video("a","2026-10-01",null),video("b","2026-10-02",null)];
 assert.deepEqual(selectFeaturedShort(list,"auto","",now),{video:list[1],reason:"recent"});
 assert.equal(selectFeaturedShort(list,"manual","b",now).video.id,"b");
});
