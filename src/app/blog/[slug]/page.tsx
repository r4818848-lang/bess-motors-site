import Link from "next/link";
import { PhoneLink } from "@/components/analytics/PhoneLink";
import { BookingLink } from "@/components/analytics/BookingLink";
import { notFound } from "next/navigation";
import { StructuredData } from "@/components/seo/StructuredData";
import { blogPosts, getBlogPost } from "@/lib/blog-posts";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { blogPostingSchema, faqPageSchema } from "@/lib/seo-structured-data";

export function generateStaticParams() {
  return blogPosts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) return {};
  return buildPageMetadata({
    title: post.title,
    description: post.excerpt,
    path: `/blog/${post.slug}`,
    absoluteTitle: true,
    openGraphType: "article",
    publishedTime: post.date,
    modifiedTime: post.updatedAt ?? post.date,
    ogImageAlt: `${post.title} — BESS MOTORS`,
    keywords: [post.title, "BESS MOTORS", "serwis samochodowy Warszawa", "porady"],
  });
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getBlogPost(slug);
  if (!post) notFound();

  const updated = post.updatedAt ?? post.date;
  const tireAdLink = post.relatedHrefs?.find(
    (l) => l.href === "/sezonowa-wymiana-opon-warszawa"
  );
  const primaryCta = post.primaryCta ?? {
    href: tireAdLink?.href ?? "/booking",
    label: tireAdLink ? "Umów wymianę opon" : "Umów wizytę online",
  };
  const [intro, ...remainingParagraphs] = post.body.split("\n\n");

  return (
    <>
      <StructuredData data={blogPostingSchema(post)} />
      {post.faq?.length ? <StructuredData data={faqPageSchema(post.faq)} /> : null}
      <article lang="pl" className="pt-28 pb-20 px-4 max-w-3xl mx-auto">
        <div className="mb-6 h-1 w-16 bg-bm-red" />
        <nav aria-label="Breadcrumb" className="text-sm text-bm-muted">
          <Link href="/" className="hover:text-bm-red">
            Strona główna
          </Link>
          {" · "}
          <Link href="/blog" className="hover:text-bm-red">
            Blog
          </Link>
        </nav>
        <p className="text-xs text-bm-muted mt-4">
          <time dateTime={post.date}>{post.date}</time>
          {updated !== post.date ? (
            <>
              {" · "}
              aktualizacja <time dateTime={updated}>{updated}</time>
            </>
          ) : null}
        </p>
        <h1 className="font-display text-3xl uppercase text-glow mt-2">{post.title}</h1>
        <p className="mt-4 text-sm text-bm-muted" data-testid="blog-author">Materiał informacyjny BESS MOTORS · <Link href="/about" className="underline underline-offset-4">O warsztacie</Link></p>
        {post.primaryCta ? (
          <>
            <p className="text-bm-muted mt-6 leading-relaxed">{intro}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href={primaryCta.href} className="btn-primary inline-flex text-sm">
                {primaryCta.label}
              </Link>
              {post.slug === "wymiana-rozrzadu-ile-trwa" ? (
                <PhoneLink trackSource="blog_timing_call" className="btn-outline inline-flex text-sm">
                  Zadzwoń: +48 791 257 229
                </PhoneLink>
              ) : null}
            </div>
            {remainingParagraphs.length ? <p className="text-bm-muted mt-6 leading-relaxed whitespace-pre-line">{remainingParagraphs.join("\n\n")}</p> : null}
          </>
        ) : (
          <p className="text-bm-muted mt-6 leading-relaxed whitespace-pre-line">{post.body}</p>
        )}

        {post.sections?.length ? (
          <>
            <nav aria-label="Spis treści" className="mt-8 rounded-xl border border-bm-border/50 p-5" data-testid="blog-toc">
              <h2 className="font-semibold text-white">Spis treści</h2>
              <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-bm-copy">
                {post.sections.map((section, index) => <li key={index}><a href={"#sekcja-" + (index + 1)} className="underline underline-offset-4">{section.heading}</a></li>)}
                {post.faq?.length ? <li><a href="#pytania" className="underline underline-offset-4">Najczęstsze pytania</a></li> : null}
              </ol>
            </nav>
            {post.sections.map((section, index) => (
              <section key={index} aria-labelledby={"sekcja-" + (index + 1)} className="mt-8">
                <h2 id={"sekcja-" + (index + 1)} className="scroll-mt-24 text-xl font-bold text-white">{section.heading}</h2>
                {section.paragraphs.map((paragraph, i) => <p key={i} className="mt-3 leading-relaxed text-bm-copy">{paragraph}</p>)}
                {section.bullets?.length ? <ul className="mt-3 list-disc space-y-2 pl-5 text-bm-copy">{section.bullets.map((bullet, i) => <li key={i}>{bullet}</li>)}</ul> : null}
              </section>
            ))}
          </>
        ) : null}
        {post.faq?.length ? (
          <section className="mt-8" aria-labelledby="pytania">
            <h2 id="pytania" className="scroll-mt-24 text-xl font-bold text-white">Najczęstsze pytania</h2>
            {post.faq.map(item => <details key={item.q} className="mt-3 rounded-xl border border-white/10 p-4"><summary className="cursor-pointer font-semibold">{item.q}</summary><p className="mt-3 text-bm-copy">{item.a}</p></details>)}
          </section>
        ) : null}

        {post.relatedHrefs?.length ? (
          <section className="mt-10 border-t border-bm-border/50 pt-6" aria-labelledby="related-services">
            <h2 id="related-services" className="font-display text-sm uppercase text-bm-red mb-3">
              Powiązane usługi
            </h2>
            <ul className="flex flex-wrap gap-2">
              {post.relatedHrefs.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex rounded-lg border border-bm-border/60 px-3 py-2 text-sm text-bm-silver hover:border-bm-red/40 hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <p className="mt-10 flex flex-wrap gap-3">
          {primaryCta.href.startsWith("/booking") ? <BookingLink href={primaryCta.href} trackSource={"blog_" + post.slug} className="btn-primary inline-flex text-sm">{primaryCta.label}</BookingLink> : <Link href={primaryCta.href} className="btn-primary inline-flex text-sm">{primaryCta.label}</Link>}
          <Link href="/contacts" className="btn-outline inline-flex text-sm">
            Kontakt
          </Link>
          {post.slug === "wymiana-rozrzadu-ile-trwa" ? (
            <PhoneLink trackSource="blog_timing_bottom_call" className="btn-outline inline-flex text-sm">
              Zadzwoń do warsztatu
            </PhoneLink>
          ) : null}
        </p>
      </article>
    </>
  );
}
