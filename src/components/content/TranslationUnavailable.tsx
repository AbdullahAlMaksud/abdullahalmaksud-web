"use client";

import { useSite } from "@/contexts/SiteContext";
import { TopHeader } from "@/components/layout/TopHeader";
import { Footer } from "@/components/layout/Footer";

export function TranslationUnavailable({
  availableLocales = [],
}: {
  availableLocales?: ("bn" | "en")[];
}) {
  const { locale, setLocale, site } = useSite();
  const other = availableLocales.find((value) => value !== locale);
  return (
    <div className="flex min-h-screen flex-col bg-[#F7F7F5] text-[#111]">
      <TopHeader />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-start justify-center gap-5 px-6 py-24">
        <h1 className="font-display text-3xl font-semibold">
          {locale === "bn" ? "বাংলা অনুবাদ এখনও প্রকাশিত হয়নি" : "English translation coming soon"}
        </h1>
        <p className="font-editorial-body text-lg text-neutral-600">
          {locale === "bn"
            ? "অনুবাদ রিভিউ করে প্রকাশ করার পর এখানে পড়তে পারবেন।"
            : "This translation will be available after it has been reviewed and published."}
        </p>
        {other && (
          <button
            type="button"
            className="border border-black bg-black px-5 py-3 text-sm text-white focus-visible:outline-2 focus-visible:outline-offset-4"
            onClick={() => setLocale(other)}
          >
            {other === "bn" ? "বাংলায় পড়ুন" : "Read in English"}
          </button>
        )}
      </main>
      {site && (
        <Footer
          copyright={site.footer.copyright}
          rights={site.footer.rights}
          socials={site.footer.socials}
        />
      )}
    </div>
  );
}
