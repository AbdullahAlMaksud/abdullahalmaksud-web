"use client";

import { useId } from "react";
import { PageIntro, PageTitle } from "@/components/layout/PageIntro";
import { TopHeader } from "@/components/layout/TopHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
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

const PreferenceSelect = <T extends string>({
  label,
  value,
  options,
  onChange,
  disabled,
}: PreferenceSelectProps<T>) => {
  const id = useId();

  return (
    <div className="grid gap-3 py-5 sm:grid-cols-2 sm:items-center">
      <Label htmlFor={id} className="text-base leading-normal font-medium text-[#111]">
        {label}
      </Label>
      <Select
        value={value}
        disabled={disabled}
        onValueChange={(nextValue) => {
          const selected = options.find((option) => option.value === nextValue);
          if (selected) onChange(selected.value);
        }}
      >
        <SelectTrigger
          id={id}
          className="h-auto min-h-11 py-2.5 font-sans text-base leading-normal tracking-normal text-[#111] normal-case hover:border-neutral-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111] disabled:cursor-wait disabled:opacity-100"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem
              key={option.value}
              value={option.value}
              lang={option.lang}
              className="py-2.5 pr-3 pl-9 font-sans text-base leading-normal tracking-normal normal-case"
            >
              {option.lang ? <span lang={option.lang}>{option.label}</span> : option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

export const SettingsScreen = () => {
  const { locale, localeReady, setLocale, appearance, setAppearance } = useSite();
  const t = copy[locale];

  return (
    <div className="min-h-screen">
      <TopHeader backHref="/" contextLabel={t.title} />
      <main>
        <PageIntro>
          <PageTitle>{t.title}</PageTitle>
          <p className="mt-3 text-base text-neutral-600">{t.description}</p>
        </PageIntro>
        <div className="page-container pb-20">
          <Card>
            <CardContent className="px-6 py-1 sm:px-8">
              <PreferenceSelect
                label={t.language}
                value={locale}
                options={languageOptions}
                onChange={setLocale}
                disabled={!localeReady}
              />
              <Separator />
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
              <Separator />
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
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};
