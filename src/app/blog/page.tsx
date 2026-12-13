import type { Metadata } from "next";
import Link from "next/link";
import { blogPosts, type BlogPost } from "@/lib/blog-posts";
import { buildPageMetadata } from "@/lib/seo-metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "Blog — porady serwisowe Warszawa",
  description: "Porady BESS MOTORS: opony, olej i filtry, hamulce, diagnostyka, rozrząd i personalizacja auta. Warsztat Warszawa Włochy.",
  path: "/blog",
});

const groups = [
  ["tires", "Opony i wulkanizacja"],
  ["maintenance", "Obsługa techniczna i naprawy"],
  ["brakes", "Hamulce"],
  ["diagnostics", "Diagnostyka"],
  ["customization", "Personalizacja samochodu"],
  ["other", "Pozostałe porady"],
] as const;

function category(post: BlogPost): NonNullable<BlogPost["category"]> {
  if (post.category) return post.category;
  if (post.slug === "diagnostyka-elektryki-objawy") return "diagnostics";
  return "other";
}

export default function BlogPage() {
  const sections = groups.map(([id, name]) => ({id, name, posts: blogPosts.filter(p => category(p) === id).sort((a,b) => b.date.localeCompare(a.date))})).filter(g => g.posts.length);
  return (
    <main lang="pl" className="pt-28 pb-20 px-4 max-w-5xl mx-auto">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-bm-red">BESS MOTORS</p>
      <h1 className="mt-3 font-display text-4xl uppercase text-white">Blog — porady serwisowe</h1>
      <div className="mt-4 h-1 w-16 bg-bm-red" />
      <p className="mt-5 max-w-3xl leading-relaxed text-bm-copy">Porady dla kierowców, informacje o przygotowaniu samochodu do wizyty i aktualny zakres usług warsztatu w Warszawie Włochach.</p>
      <nav aria-label="Tematy porad" className="mt-6 flex flex-wrap gap-3">
        {sections.map(g => <a key={g.id} href={"#temat-" + g.id} className="btn-outline text-sm min-h-11">{g.name}</a>)}
      </nav>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/wymiana-opon-warszawa#kalkulator-opon" className="btn-outline text-sm">Kalkulator wymiany opon</Link>
        <Link href="/wymiana-oleju#kalkulator-to" className="btn-outline text-sm">Kalkulator obsługi technicznej</Link>
        <Link href="/gallery" className="btn-outline text-sm">Zdjęcia prac warsztatu</Link>
      </div>
      {sections.map(g => <section key={g.id} aria-labelledby={"temat-" + g.id} className="mt-10">
        <h2 id={"temat-" + g.id} className="scroll-mt-24 text-xl font-bold text-white">{g.name}</h2>
        <ul className="mt-4 grid gap-4 md:grid-cols-2">
          {g.posts.map(p => <li key={p.slug} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <p className="text-xs text-bm-muted"><time dateTime={p.date}>{p.date}</time>{p.updatedAt && p.updatedAt !== p.date ? <> · aktualizacja <time dateTime={p.updatedAt}>{p.updatedAt}</time></> : null}</p>
            <h3 className="mt-2 font-display text-xl text-white"><Link href={"/blog/" + p.slug} className="hover:text-bm-red">{p.title}</Link></h3>
            <p className="mt-3 text-sm leading-relaxed text-bm-muted">{p.excerpt}</p>
          </li>)}
        </ul>
      </section>)}
    </main>
  );
}
