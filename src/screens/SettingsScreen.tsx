"use client";

import { useId } from "react";
import { ChevronDown } from "lucide-react";
import { TopHeader } from "@/components/layout/TopHeader";
import { useSite } from "@/contexts/SiteContext";
import type { SupportedLocale } from "@/types/site";

const copy = {
  en: {
    title: "Settings",
    description: "Changes apply across the site and are saved in this browser.",
    language: "Language",
    font: "Font",
    textSize: "Text size",
    default: "Default",
    sans: "Sans serif",
    serif: "Serif",
    small: "Small",
    large: "Large",
  },
  bn: {
    title: "সেটিংস",
    description: "পরিবর্তন পুরো সাইটে প্রযোজ্য হবে এবং এই ব্রাউজারে সেভ থাকবে।",
    language: "ভাষা",
    font: "ফন্ট",
    textSize: "লেখার সাইজ",
    default: "ডিফল্ট",
    sans: "স্যান্স সেরিফ",
    serif: "সেরিফ",
    small: "ছোট",
    large: "বড়",
  },
};

const languageOptions: { value: SupportedLocale; label: string; lang: SupportedLocale }[] = [
  { value: "en", label: "English", lang: "en" },
  { value: "bn", label: "বাংলা", lang: "bn" },
];

interface PreferenceSelectProps<T extends string> {
  label: string;
  value: T;
  options: { value: T; label: string; lang?: string }[];
  onChange: (value: T) => void;
  disabled: boolean;
}

function PreferenceSelect<T extends string>({
  label,
  value,
  options,
  onChange,
  disabled,
}: PreferenceSelectProps<T>) {
  const id = useId();

  return (
    <div className="grid gap-3 border-b border-neutral-200 py-5 sm:grid-cols-2 sm:items-center">
      <label htmlFor={id} className="font-medium text-[#111]">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          disabled={disabled}
          onChange={(event) => {
            const selected = options.find((option) => option.value === event.target.value);
            if (selected) onChange(selected.value);
          }}
          className="min-h-11 w-full cursor-pointer appearance-none border border-neutral-300 bg-white py-2.5 pr-10 pl-3 text-base text-[#111] transition-colors hover:border-neutral-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111] disabled:cursor-wait"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value} lang={option.lang}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-neutral-600"
        />
      </div>
    </div>
  );
}

export function SettingsScreen() {
  const { locale, localeReady, setLocale, appearance, setAppearance } = useSite();
  const t = copy[locale];

  return (
    <div className="min-h-screen">
      <TopHeader />
      <main className="mx-auto max-w-3xl px-5 pt-12 pb-20 sm:px-8 sm:pt-20">
        <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">{t.title}</h1>
        <p className="mt-4 text-base text-neutral-600">{t.description}</p>

        <div className="mt-8 border-t border-neutral-200">
          <PreferenceSelect
            label={t.language}
            value={locale}
            options={languageOptions}
            onChange={setLocale}
            disabled={!localeReady}
          />
          <PreferenceSelect
            label={t.font}
            value={appearance.font}
            options={[
              { value: "default", label: t.default },
              { value: "sans", label: t.sans },
              { value: "serif", label: t.serif },
            ]}
            onChange={(font) => setAppearance({ ...appearance, font })}
            disabled={!localeReady}
          />
          <PreferenceSelect
            label={t.textSize}
            value={appearance.textSize}
            options={[
              { value: "small", label: t.small },
              { value: "default", label: t.default },
              { value: "large", label: t.large },
            ]}
            onChange={(textSize) => setAppearance({ ...appearance, textSize })}
            disabled={!localeReady}
          />
        </div>
      </main>
    </div>
  );
}
