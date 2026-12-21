import {clearSessionCookie} from "../../_auth.js";
export async function onRequestPost(){return Response.json({ok:true},{headers:{"set-cookie":clearSessionCookie(),"cache-control":"no-store"}})}