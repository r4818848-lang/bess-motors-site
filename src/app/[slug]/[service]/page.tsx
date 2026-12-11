import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { StructuredData } from "@/components/seo/StructuredData";
import { BookingLink } from "@/components/analytics/BookingLink";
import { PhoneLink } from "@/components/analytics/PhoneLink";
import { businessConfig } from "@/lib/businessConfig";
import { getSiteUrl } from "@/lib/seo";
import { ENHANCEMENT_HUB_SLUG, enhancementServices } from "@/lib/enhancement-services";
import { getRelatedLandingLinks } from "@/lib/seo-landing-related";
import { getInternationalService, internationalAlternates, internationalBusinessHours, internationalCopy, internationalLocales, internationalPath, internationalServiceSlugs, isInternationalLocale } from "@/lib/international-service-seo";

type Props = { params: Promise<{ slug: string; service: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return internationalLocales.flatMap(locale => internationalServiceSlugs.map(slug => ({slug:locale,service:slug})));
}
export async function generateMetadata({params}:Props):Promise<Metadata> {
  const {slug:locale,service:slug}=await params;
  if(!isInternationalLocale(locale)) return {};
  const data=getInternationalService(slug,locale);
  if(!data) return {};
  const canonical=getSiteUrl()+internationalPath(locale,slug);
  return {
    title:data.title, description:data.description,
    alternates:{canonical,languages:internationalAlternates(slug)},
    robots:{index:true,follow:true},
    openGraph:{title:data.title+" | BESS MOTORS",description:data.description,url:canonical,locale:{ru:"ru_RU",uk:"uk_UA",en:"en_GB"}[locale],siteName:"BESS MOTORS",type:"website"},
    twitter:{card:"summary_large_image",title:data.title+" | BESS MOTORS",description:data.description},
  };
}
export default async function InternationalServiceRoute({params}:Props) {
  const {slug:locale,service:slug}=await params;
  if(!isInternationalLocale(locale)) notFound();
  const data=getInternationalService(slug,locale);
  if(!data) notFound();
  const ui=internationalCopy[locale];
  const base=getSiteUrl();
  const url=base+internationalPath(locale,slug);
  const related=slug==="services"?internationalServiceSlugs.filter(s=>s!==slug):slug===ENHANCEMENT_HUB_SLUG?enhancementServices.map(s=>s.slug):data.category==="customization"?enhancementServices.filter(s=>s.slug!==slug).slice(0,6).map(s=>s.slug):getRelatedLandingLinks(slug).map(x=>x.slug);
  const links=related.flatMap(s=>{const d=getInternationalService(s,locale);return d?[{slug:s,title:d.title}]:[]});
  const schema={"@context":"https://schema.org","@graph":[
    {"@type":data.category==="directory"?"CollectionPage":"WebPage","@id":url+"#webpage",url,name:data.title,description:data.description,inLanguage:locale,isPartOf:{"@id":base+"/#website"},about:{"@id":base+"/#business"}},
    ...(data.category==="directory"?[]:[{"@type":"Service","@id":url+"#service",name:data.title,description:data.description,url,provider:{"@id":base+"/#business"},areaServed:{"@type":"City",name:"Warszawa"}}]),
  ]};
  return (
    <article lang={locale} className="mx-auto max-w-5xl px-4 pb-20 pt-28 sm:px-6">
      <StructuredData data={schema} />
      <nav aria-label={ui.languages} className="mb-6 flex flex-wrap gap-3 text-sm">
        {(["pl",...internationalLocales] as const).map(l=><Link key={l} href={internationalPath(l,slug)} hrefLang={l} lang={l} aria-current={l===locale?"page":undefined} className="rounded-lg border border-white/20 px-3 py-2">{({pl:"Polski",ru:"Русский",uk:"Українська",en:"English"})[l]}</Link>)}
      </nav>
      <Link href={internationalPath(locale,"services")} className="text-sm text-bm-muted">{ui.services}</Link>
      <p className="mt-4 text-sm font-bold text-bm-red">BESS MOTORS · Warszawa Włochy</p>
      <h1 className="mt-3 font-display text-4xl font-bold leading-tight sm:text-5xl">{data.title}</h1>
      <p className="mt-5 max-w-3xl text-lg leading-relaxed">{data.intro}</p>
      <p className="mt-4 text-sm leading-relaxed text-bm-muted">{businessConfig.addressLine} · {internationalBusinessHours(locale)}. {ui.noMobile}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <BookingLink trackSource={"international_"+locale+"_"+slug} className="btn-primary">{ui.booking}</BookingLink>
        <PhoneLink trackSource={"international_"+locale+"_"+slug} className="btn-outline">{businessConfig.phoneDisplay}</PhoneLink>
      </div>
      {data.photo&&<div className="relative mt-8 aspect-[16/9] max-w-2xl overflow-hidden rounded-xl"><Image src={data.photo} alt={data.title} fill sizes="(max-width: 700px) 95vw, 640px" className="object-cover"/></div>}
      {data.price&&<section className="mt-10 rounded-xl border border-white/20 p-5">
        <h2 className="text-2xl font-bold">{ui.price}</h2>
        <p className="mt-3 text-xl font-bold">{data.price.from?ui.from+" ":""}{data.price.amount} zł</p>
        <p className="mt-3">{data.price.note}</p>
        {data.price.materials&&<p className="mt-2">{ui.materials}</p>}
        {data.price.rows.length>0&&<table className="mt-4 w-full text-sm"><tbody>{data.price.rows.map((r,i)=><tr className="border-b border-white/10" key={i}><th scope="row" className="py-2 text-left font-normal">{r.label}</th><td className="py-2 text-right">{r.from?ui.from+" ":""}{r.amount} zł</td></tr>)}</tbody></table>}
        <ul className="mt-4 list-disc space-y-2 pl-5">{data.price.includes.map((x,i)=><li key={i}>{x}</li>)}</ul>
        <Link href="/cennik" className="mt-4 inline-block underline">{ui.priceLink}</Link>
      </section>}
      {data.sections.length>0&&<section className="mt-10 space-y-5">{data.sections.map((s,i)=><div key={i}><h2 className="text-xl font-bold">{s.title}</h2><p className="mt-2 leading-relaxed text-bm-copy">{s.body}</p></div>)}</section>}
      {data.preparation&&<section className="mt-10"><h2 className="text-xl font-bold">{ui.preparation}</h2><ul className="mt-3 list-disc space-y-2 pl-5">{data.preparation.map((x,i)=><li key={i}>{x}</li>)}</ul></section>}
      {data.faq.length>0&&<section className="mt-10"><h2 className="text-2xl font-bold">{ui.faq}</h2><dl className="mt-4 space-y-5">{data.faq.map((x,i)=><div key={i}><dt className="font-bold">{x.q}</dt><dd className="mt-2 leading-relaxed text-bm-copy">{x.a}</dd></div>)}</dl></section>}
      <p className="mt-8">{ui.quote}</p>
      {links.length>0&&<section className="mt-10"><h2 className="text-xl font-bold">{ui.related}</h2><ul className="mt-4 grid gap-2 sm:grid-cols-2">{links.map(x=><li key={x.slug}><Link className="block rounded-lg border border-white/15 p-3 hover:underline" href={internationalPath(locale,x.slug)}>{x.title}</Link></li>)}</ul></section>}
      <div className="mt-8 flex flex-wrap gap-3"><BookingLink trackSource={"international_footer_"+locale+"_"+slug} className="btn-primary">{ui.booking}</BookingLink><PhoneLink trackSource={"international_footer_"+locale+"_"+slug} className="btn-outline">{businessConfig.phoneDisplay}</PhoneLink></div>
    </article>
  );
}
