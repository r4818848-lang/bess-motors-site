import type { Metadata } from "next";
import Link from "next/link";
import { buildPageMetadata } from "@/lib/seo-metadata";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = buildPageMetadata({
  title: "Polityka prywatności",
  description: "Polityka prywatności i RODO — BESS MOTORS Warszawa.",
  path: "/privacy",
  noIndex: true,
});

export default function PrivacyPage() {
  return (
    <div className="pt-28 pb-20 px-4 max-w-3xl mx-auto">
      <h1 className="font-display text-3xl uppercase text-glow mb-6">Polityka prywatności</h1>
      <div className="space-y-4 text-bm-muted text-sm leading-relaxed">
        <p>
          Administratorem danych osobowych jest BESS MOTORS ({siteConfig.address}). Kontakt:{" "}
          <a href={`mailto:${siteConfig.email}`} className="text-bm-red hover:underline">
            {siteConfig.email}
          </a>
          , tel. {siteConfig.phone}.
        </p>
        <p>
          Przetwarzamy dane podane przy rezerwacji wizyty, w koncie klienta, podpisie dokumentów
          oraz w komunikacji (WhatsApp, Telegram, e-mail, telefon) — w celu realizacji usług serwisowych,
          rozliczeń i kontaktu z klientem.
        </p>
        <h2 id="whatsapp" className="font-display text-lg uppercase text-white pt-4">
          WhatsApp i Telegram
        </h2>
        <p>
          Gdy piszesz do nas przez WhatsApp (WhatsApp Business Platform, Meta Platforms Ireland Ltd.) lub
          Telegram, przetwarzamy Twój numer telefonu, imię widoczne w komunikatorze, treść wiadomości oraz
          przesłane zdjęcia, dokumenty i nagrania głosowe — wyłącznie po to, aby odpowiedzieć na zapytanie,
          podać cenę, umówić wizytę i przypomnieć o niej. Część odpowiedzi może przygotowywać nasz
          asystent automatyczny działający na komputerze serwisu; zawsze możesz poprosić o kontakt z
          pracownikiem. Nie sprzedajemy tych danych i nie używamy ich do reklam. Wiadomości przechowujemy
          do 24 miesięcy od ostatniego kontaktu, chyba że są potrzebne dłużej do rozliczeń.
        </p>
        <h2 id="usuniecie-danych" className="font-display text-lg uppercase text-white pt-4">
          Usunięcie danych
        </h2>
        <p>
          Aby usunąć swoje dane (w tym historię rozmowy z WhatsApp i Telegram), napisz na{" "}
          <a href={`mailto:${siteConfig.email}`} className="text-bm-red hover:underline">
            {siteConfig.email}
          </a>{" "}
          lub wyślij nam wiadomość „usuń moje dane” z numeru, którego dotyczy prośba. Usuniemy dane w ciągu
          30 dni, z wyjątkiem dokumentów, które musimy przechowywać na podstawie przepisów podatkowych.
        </p>
        <p>
          Podstawa prawna: wykonanie umowy (art. 6 ust. 1 lit. b RODO), prawnie uzasadniony interes
          (art. 6 ust. 1 lit. f RODO) oraz — w razie zgody — marketing (art. 6 ust. 1 lit. a RODO).
        </p>
        <p>
          Dane przechowujemy przez okres niezbędny do obsługi klienta i wymogów księgowych. Masz
          prawo dostępu, sprostowania, usunięcia, ograniczenia przetwarzania, przenoszenia danych
          oraz sprzeciwu — pisząc na adres e-mail serwisu. Zgodę (np. na marketing) możesz wycofać w
          dowolnym momencie; nie wpływa to na zgodność z prawem przetwarzania przed jej wycofaniem. Masz
          też prawo wnieść skargę do Prezesa Urzędu Ochrony Danych Osobowych (ul. Stawki 2, 00-193 Warszawa).
        </p>
        <h2 id="odbiorcy" className="font-display text-lg uppercase text-white pt-4">
          Odbiorcy danych
        </h2>
        <p>
          Dane powierzamy wyłącznie podmiotom, które pomagają nam świadczyć usługi: dostawcom hostingu
          strony i bazy danych (Vercel, Supabase), komunikatorów (WhatsApp — Meta Platforms Ireland Ltd.,
          Telegram) oraz narzędzi analitycznych (Google). Część z nich może przetwarzać dane poza
          Europejskim Obszarem Gospodarczym (np. w USA) — wtedy na podstawie decyzji Komisji Europejskiej
          stwierdzającej odpowiedni stopień ochrony (EU-US Data Privacy Framework) lub standardowych
          klauzul umownych.
        </p>
        <p>
          Podanie danych jest dobrowolne, ale bez numeru telefonu i informacji o samochodzie nie możemy
          umówić wizyty ani przygotować wyceny. Asystent automatyczny nie podejmuje wobec Ciebie decyzji
          wywołujących skutki prawne (art. 22 RODO) — ceny i terminy potwierdza serwis.
        </p>
        <p>
          Pliki cookies i narzędzia analityczne (Google, Meta) służą statystyce i reklamom —
          możesz je ograniczyć w ustawieniach przeglądarki.
        </p>
      </div>
      <Link href="/" className="inline-block mt-10 text-sm text-bm-red hover:underline">
        ← Strona główna
      </Link>
    </div>
  );
}
