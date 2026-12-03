"use client";

import { useState } from "react";
import { PageIntro, PageTitle } from "@/components/layout/PageIntro";
import { TopHeader } from "@/components/layout/TopHeader";
import { Footer } from "@/components/layout/Footer";
import { NetworkErrorView } from "@/components/common/NetworkErrorView";
import { PageSkeleton } from "@/components/common/PageSkeleton";
import { Mail, Copy, Check, Download, Calendar, Clock } from "lucide-react";
import { ContactForm } from "@/screens/contact/ContactForm";
import { useSite } from "@/contexts/SiteContext";

export const ContactScreen = () => {
  const { site, isLoading, isError, retry } = useSite();
  const [copied, setCopied] = useState(false);

  if (isError) {
    return <NetworkErrorView onRetry={retry} />;
  }

  if (isLoading || !site) {
    return <PageSkeleton />;
  }

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(site.contact.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const cvUrl = site.meta.cvUrl || "";

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#F7F7F5] text-black">
      <div>
        <TopHeader backHref="/" contextLabel={site.contact.badge} />

        <PageIntro>
          <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-12">
            <div className="min-w-0 space-y-8">
              <div className="space-y-3">
                <PageTitle>{site.contact.headline}</PageTitle>

                <p className="font-editorial-body pt-1 text-base leading-relaxed text-neutral-700">
                  {site.contact.intro}
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <Clock className="mt-1 h-4 w-4 shrink-0 text-black" />
                  <div>
                    <div className="font-mono text-[10px] font-bold tracking-widest text-neutral-500 uppercase">
                      {site.contact.responseTimeLabel}
                    </div>
                    <div className="font-sans text-sm font-semibold text-black">
                      {site.contact.responseTimeValue}
                    </div>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <Calendar className="mt-1 h-4 w-4 shrink-0 text-black" />
                  <div>
                    <div className="font-mono text-[10px] font-bold tracking-widest text-neutral-500 uppercase">
                      {site.contact.availabilityLabel}
                    </div>
                    <div className="font-sans text-sm font-semibold text-black">
                      {site.contact.availabilityValue}
                    </div>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <Mail className="mt-1 h-4 w-4 shrink-0 text-black" />
                  <div className="space-y-1">
                    <div className="font-mono text-[10px] font-bold tracking-widest text-neutral-500 uppercase">
                      {site.contact.emailLabel}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-black">
                        {site.contact.email}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        className="flex cursor-pointer items-center gap-1 border border-neutral-300 px-2 py-0.5 font-mono text-[10px] uppercase hover:border-black"
                      >
                        {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                        <span>{copied ? site.contact.copiedLabel : site.contact.copyLabel}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                {cvUrl && (
                  <a
                    href={cvUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 border border-black px-4 py-2 font-mono text-xs font-bold text-black uppercase transition-colors hover:bg-black hover:text-white"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>{site.contact.cvButtonLabel}</span>
                  </a>
                )}
              </div>
            </div>

            <div className="min-w-0">
              <ContactForm />
            </div>
          </div>
        </PageIntro>
      </div>

      <Footer
        copyright={site.footer.copyright}
        rights={site.footer.rights}
        socials={site.footer.socials}
      />
    </div>
  );
};
