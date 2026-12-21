const enc=new TextEncoder();
function b64url(bytes){let s="";for(const b of bytes)s+=String.fromCharCode(b);return btoa(s).replace(/=/g,"").replace(/\+/g,"-").replace(/\//g,"_")}
function decode64(s){s=s.replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";return Uint8Array.from(atob(s),c=>c.charCodeAt(0))}
async function key(secret){return crypto.subtle.importKey("raw",enc.encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign","verify"])}
export async function createSession(user,secret){const now=Math.floor(Date.now()/1000),payload={sub:user.sub,email:user.email,name:user.name||"",picture:user.picture||"",iat:now,exp:now+604800};const head=b64url(enc.encode(JSON.stringify({alg:"HS256",typ:"JWT"}))),body=b64url(enc.encode(JSON.stringify(payload))),input=head+"."+body,sig=await crypto.subtle.sign("HMAC",await key(secret),enc.encode(input));return input+"."+b64url(new Uint8Array(sig))}
export async function readSession(request,secret){try{const cookie=request.headers.get("cookie")||"",token=cookie.split(";").map(x=>x.trim()).find(x=>x.startsWith("syntoo_session="))?.slice(15);if(!token)return null;const [h,p,s]=token.split("."),k=await key(secret),valid=await crypto.subtle.verify("HMAC",k,decode64(s),enc.encode(h+"."+p));if(!valid)return null;const data=JSON.parse(new TextDecoder().decode(decode64(p)));if(data.exp<Date.now()/1000)return null;return data}catch{return null}}
export function sessionCookie(token){return "syntoo_session="+token+"; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=604800"}
export function clearSessionCookie(){return "syntoo_session=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0"}
export async function requireUser(request,env){if(!env.SESSION_SECRET)return null;return readSession(request,env.SESSION_SECRET)}
