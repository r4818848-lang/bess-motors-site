import { NextResponse } from "next/server";
import { issueClientToken } from "@/lib/server/issue-client-token";
import { verifyToken } from "@/lib/server/verify-session";
import { cloudGetCrmStore } from "@/lib/server/crm-cloud";
import { currentClientIdentity } from "@/lib/server/recorded-client-identity";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function bearerToken(req: Request): string | null {
  const h = req.headers.get("authorization");
  if (!h?.startsWith("Bearer ")) return null;
  return h.slice(7).trim() || null;
}

/** Fresh client JWT signed with server JWT_SECRET. */
export async function POST(req: Request) {
  const token = bearerToken(req);
  if (!token) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  const session = await verifyToken(token);
  if (!session || session.role !== "client") {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  const snap=await cloudGetCrmStore();
  const user=snap&&currentClientIdentity(snap.doc,session.sub,session.phone);
  if(!user)return NextResponse.json({ok:false,error:"unauthorized"},{status:401,headers:{"Cache-Control":"no-store"}});
  const fresh = await issueClientToken(user.id, user.phone);
  return NextResponse.json({
    ok: true,
    token: fresh,
    userId: session.sub,
    role: "client" as const,
  });
}
