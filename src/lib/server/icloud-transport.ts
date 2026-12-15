/** Restricted CalDAV transport. No credentials or response body in diagnostics. */
export class ExchangeError extends Error {}

type Credentials = { login: string; password: string };
type Diagnostic = {
  status: number;
  endpoint: "root" | "shard";
  discoveryEndpoint: boolean;
  method: string;
  authorizationSupplied: boolean;
};
function unquote(value: string | undefined) {
  const clean = (value ?? "").replace(/[\u200B-\u200D\uFEFF]/g,"").trim();
  return clean.length >= 2 && ((clean.startsWith('"') && clean.endsWith('"')) ||
    (clean.startsWith("'") && clean.endsWith("'"))) ? clean.slice(1,-1).trim() : clean;
}
export function readICloudCredentials(env: Record<string,string|undefined>): Credentials {
  const login=unquote(env.BESS_ICLOUD_USER), password=unquote(env.BESS_ICLOUD_APP_PASSWORD);
  if (!login || !password) throw new ExchangeError("icloud_authorization_required");
  if (/[\x00-\x20\x7f:]/.test(login) || /[\x00-\x20\x7f]/.test(password) || login.length>254 || password.length>256)
    throw new ExchangeError("icloud_credential_format");
  return {login,password};
}
export function isTrustedICloudCalendarUrl(url: URL) {
  return url.protocol === "https:" && /^(?:p[0-9]+-)?caldav\.icloud\.com$/i.test(url.hostname)
    && !url.port && !url.username && !url.password;
}
const redirectCodes = new Set([301,302,307,308]);
const methodNames = new Set(["GET","HEAD","PROPFIND","REPORT","PUT","DELETE","MKCALENDAR","OPTIONS","PROPPATCH"]);
export function createICloudTransport(credentials: Credentials, fetchImpl: typeof fetch = fetch, report?: (event: Diagnostic)=>void): typeof fetch {
  const authorization="Basic "+Buffer.from(credentials.login+":"+credentials.password).toString("base64");
  return async (input,init) => {
    let url=new URL(input instanceof Request ? input.url : input.toString());
    if (!isTrustedICloudCalendarUrl(url)) throw new ExchangeError("icloud_invalid_host");
    // Preserve method, body, Depth, If-Match, and other DAV headers even when
    // the library supplies a Request rather than a URL + options.
    const request=new Request(input,init);
    const headers=new Headers(request.headers);
    const authorizationSupplied=headers.has("authorization");
    headers.set("Authorization",authorization);
    const body=request.body ? await request.arrayBuffer() : undefined;
    const signal=AbortSignal.any([request.signal,AbortSignal.timeout(10_000)]);
    for (let hop=0;hop<4;hop++) {
      if (!isTrustedICloudCalendarUrl(url)) throw new ExchangeError("icloud_invalid_host");
      const res=await fetchImpl(url,{method:request.method,headers,body,redirect:"manual",cache:"no-store",signal});
      const location=res.headers.get("location");
      if (redirectCodes.has(res.status) && location && request.redirect!=="manual") {
        if(request.redirect==="error") throw new ExchangeError("icloud_redirect_disallowed");
        url=new URL(location,url);
        continue;
      }
      report?.({status:res.status,endpoint:url.hostname==="caldav.icloud.com"?"root":"shard",
        discoveryEndpoint:url.pathname==="/.well-known/caldav",method:methodNames.has(request.method)?request.method:"OTHER",
        authorizationSupplied});
      return res;
    }
    throw new ExchangeError("icloud_redirect_limit");
  };
}
