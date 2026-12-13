import { NextResponse } from "next/server";
import { cloudGetCrmStore } from "@/lib/server/crm-cloud";
import { issueClientToken } from "@/lib/server/issue-client-token";
import { verifyTelegramWidgetAuth } from "@/lib/server/verify-telegram-auth";
import { currentClientIdentity } from "@/lib/server/recorded-client-identity";
import { readInquiryJson } from "@/lib/inquiry-input";
import { clientIp,rateLimit } from "@/lib/api-rate-limit";

export const dynamic="force-dynamic";
export const runtime="nodejs";
const headers={"Cache-Control":"private, no-store"};

export async function POST(req:Request){
  if(!rateLimit("telegram-login:"+clientIp(req),30,300_000))
    return NextResponse.json({ok:false,error:"rate_limited"},{status:429,headers:{...headers,"Retry-After":"300"}});
  let raw:unknown;
  try{raw=await readInquiryJson(req,8192);}catch{return NextResponse.json({ok:false,error:"invalid"},{status:400,headers});}
  if(!verifyTelegramWidgetAuth(raw))return NextResponse.json({ok:false,error:"invalid_telegram"},{status:401,headers});
  const snap=await cloudGetCrmStore();
  if(!snap?.doc)return NextResponse.json({ok:false,error:"cloud_empty"},{status:503,headers});
  // Previously linked identities only. Widget authentication verifies Telegram
  // account ownership, but cannot independently establish ownership of a CRM
  // account just by entering the latter's phone number or registration plate.
  const matches=snap.doc.users.filter(u=>u.role==="client"&&u.telegramUserId===raw.id);
  if(matches.length!==1||!currentClientIdentity(snap.doc,matches[0].id,matches[0].phone))
    return NextResponse.json({ok:false,error:"link_required"},{status:403,headers});
  const user=matches[0];
  const token=await issueClientToken(user.id,user.phone);
  return NextResponse.json({ok:true,token,user:{id:user.id,name:user.name,phone:user.phone}},{headers});
}
