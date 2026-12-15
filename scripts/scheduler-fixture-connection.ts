/** Explicit, isolated CI transport for the existing destructive scheduler fixture tests.
 * No arbitrary URL, cloud credentials, live database or production role is accepted. */
export function schedulerFixtureUrl(database:"postgres"|"bess_scheduler_test"|"bess_crm_copy_test"):string {
  if(process.env.BESS_SCHEDULER_DISPOSABLE_CI==="1"){
    if(process.env.CI!=="true"||process.env.GITHUB_ACTIONS!=="true"||process.env.VERCEL_ENV||
       process.env.SUPABASE_URL||process.env.SUPABASE_SERVICE_ROLE_KEY||process.env.DATABASE_URL||
       process.env.TELEGRAM_BOT_TOKEN||process.env.BESS_ICLOUD_APP_PASSWORD)
      throw new Error("refusing non-isolated scheduler fixture");
    return "postgresql://postgres:postgres@127.0.0.1:5432/"+database;
  }
  return "postgresql://ubuntu@/"+database+"?host=/var/run/postgresql";
}
