import { jwtVerify } from "jose";
import { getJwtSecretBytes } from "@/lib/server/jwt-secret";
import { staffBindingRequired, verifyLiveStaffBinding } from "@/lib/server/staff-session-binding";

export type SessionRole = "admin" | "client" | "mechanic";

/** Server-only JWT verify (no localStorage / client store). */
export async function verifyToken(
  token: string
): Promise<{ sub: string; role: SessionRole; phone?: string; staffBinding?: string } | null> {
  try {
    if (!token || token.length > 4096) return null;
    const { payload } = await jwtVerify(token, getJwtSecretBytes(), { algorithms: ["HS256"], requiredClaims: ["sub", "iat", "exp"] });
    const role = payload.role as SessionRole;
    if (role !== "admin" && role !== "client" && role !== "mechanic") return null;
    const sub = payload.sub;
    if (!sub || typeof sub !== "string") return null;
    const phone =
      typeof payload.phone === "string" && payload.phone ? payload.phone : undefined;
    const staffBinding = typeof payload.staffBinding === "string" ? payload.staffBinding : undefined;
    if (role !== "client" && staffBindingRequired()) {
      if (!phone || !(await verifyLiveStaffBinding({sub,role,phone},staffBinding))) return null;
    }
    return { sub, role, phone, ...(role!=="client"&&staffBinding?{staffBinding}:{}) };
  } catch {
    return null;
  }
}
