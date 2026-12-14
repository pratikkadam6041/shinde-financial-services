export const OWNER_COOKIE="shinde_owner_session";
export const SESSION_SECONDS=8*60*60;
// Cloudflare Workers WebCrypto supports at most 100,000 PBKDF2 iterations.
export const PIN_ITERATIONS=100_000;
const encoder=new TextEncoder();
function fromHex(value:string){if(!/^(?:[a-f0-9]{2})+$/i.test(value))return null;return Uint8Array.from(value.match(/../g)!,byte=>parseInt(byte,16))}
function toHex(value:ArrayBuffer|Uint8Array){return Array.from(value instanceof Uint8Array?value:new Uint8Array(value),b=>b.toString(16).padStart(2,"0")).join("")}
export async function verifyPin(pin:string,stored:string){
  const [saltHex,hashHex,...extra]=stored.split(":");const salt=fromHex(saltHex||""),expected=fromHex(hashHex||"");
  if(extra.length||!salt||salt.length!==16||!expected||expected.length!==32||!/^[0-9]{8}$/.test(pin))return false;
  const key=await crypto.subtle.importKey("raw",encoder.encode(pin),"PBKDF2",false,["deriveBits"]);
  const actual=new Uint8Array(await crypto.subtle.deriveBits({name:"PBKDF2",hash:"SHA-256",salt,iterations:PIN_ITERATIONS},key,256));
  let different=0;for(let i=0;i<expected.length;i++)different|=actual[i]^expected[i];return different===0;
}
async function signature(payload:string,secret:string){
  const bytes=fromHex(secret);if(!bytes||bytes.length!==32)throw Error("Owner login is not configured.");
  const key=await crypto.subtle.importKey("raw",bytes,{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  return toHex(await crypto.subtle.sign("HMAC",key,encoder.encode(payload)));
}
export async function createOwnerToken(secret:string,now=Date.now()){
  const expires=Math.floor(now/1000)+SESSION_SECONDS;const nonce=toHex(crypto.getRandomValues(new Uint8Array(16)));
  const payload=`${expires}.${nonce}`;return `${payload}.${await signature(payload,secret)}`;
}
export async function verifyOwnerToken(token:string,secret:string,now=Date.now()){
  const match=/^(\d{10})\.([a-f0-9]{32})\.([a-f0-9]{64})$/.exec(token);if(!match)return false;
  const expires=Number(match[1]),current=Math.floor(now/1000);if(expires<=current||expires>current+SESSION_SECONDS)return false;
  let expected:string;try{expected=await signature(`${match[1]}.${match[2]}`,secret)}catch{return false}
  let different=0;for(let i=0;i<expected.length;i++)different|=expected.charCodeAt(i)^match[3].charCodeAt(i);return different===0;
}
export function cookieValue(header:string|null,name:string){return header?.split(";").map(x=>x.trim()).find(x=>x.startsWith(name+"="))?.slice(name.length+1)||""}
