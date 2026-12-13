import { DAVClient } from "tsdav";
import { createICloudTransport, ExchangeError, readICloudCredentials } from "./icloud-transport";

type ProbeClient = {login:()=>Promise<unknown>;fetchCalendars:()=>Promise<{displayName?:string|null}[]>};
type ProbeFactory = (credentials:{login:string;password:string},transport:typeof fetch)=>ProbeClient;
const defaultFactory:ProbeFactory=(credentials,transport)=>{
  const client=new DAVClient({serverUrl:"https://caldav.icloud.com",credentials:{username:credentials.login,password:credentials.password},authMethod:"Basic",defaultAccountType:"caldav",fetch:transport});
  return {login:()=>client.login({loadCollections:false,loadObjects:false}),fetchCalendars:()=>client.fetchCalendars()};
};
type ProbeResult={ok:true;dedicatedCalendarCount:1}|{ok:false;stage:"credentials"|"discovery"|"calendar_list";error:string;dedicatedCalendarCount?:0|2};

/** Authentication and calendar-list check only; no CRM, event bodies or DAV writes. */
export async function probeICloudReadOnly(env:Record<string,string|undefined>=process.env,fetchImpl:typeof fetch=fetch,createClient:ProbeFactory=defaultFactory):Promise<ProbeResult>{
  let stage:"credentials"|"discovery"|"calendar_list"="credentials";
  let httpStatus:number|undefined;
  try{
    const credentials=readICloudCredentials(env);
    const safeFetch=createICloudTransport(credentials,fetchImpl,event=>{httpStatus=event.status>=400?event.status:undefined;});
    const readOnly:typeof fetch=async(input,init)=>{
      const method=(init?.method??(input instanceof Request?input.method:"GET")).toUpperCase();
      if(!["GET","HEAD","OPTIONS","PROPFIND","REPORT"].includes(method))throw new ExchangeError("icloud_probe_write_refused");
      return safeFetch(input,init);
    };
    stage="discovery";
    const dav=createClient(credentials,readOnly);
    await dav.login();
    if(httpStatus)return {ok:false,stage,error:"http_"+httpStatus};
    stage="calendar_list";
    httpStatus=undefined;
    const calendars=await dav.fetchCalendars();
    if(httpStatus)return {ok:false,stage,error:"http_"+httpStatus};
    const count=calendars.filter(c=>typeof c.displayName==="string"&&c.displayName.trim().toUpperCase()==="BESS MOTORS").length;
    if(count!==1)return {ok:false,stage,error:count===0?"dedicated_calendar_missing":"dedicated_calendar_ambiguous",dedicatedCalendarCount:count===0?0:2};
    return {ok:true,dedicatedCalendarCount:1};
  }catch(e){
    // No raw exception, credential, account email, calendar URL/name or response body leaves this probe.
    const allowed=["icloud_authorization_required","icloud_credential_format","icloud_probe_write_refused","icloud_invalid_host","icloud_redirect_disallowed","icloud_redirect_limit"];
    const error=httpStatus?"http_"+httpStatus:e instanceof ExchangeError&&allowed.includes(e.message)?e.message:"probe_failed";
    return {ok:false,stage,error};
  }
}
