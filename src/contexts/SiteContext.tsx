"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { FullScreenLoader } from "@/components/common/FullScreenLoader";
import { apiClient } from "@/lib/api/client";
import { useSiteQuery } from "@/services/site";
import type { SiteLocaleData, SupportedLocale } from "@/types/site";

interface SiteAppearance {
  font: "default" | "sans" | "serif";
  textSize: "small" | "default" | "large";
}

const defaultAppearance: SiteAppearance = { font: "default", textSize: "default" };

interface SiteContextValue {
  locale: SupportedLocale;
  localeReady: boolean;
  setLocale: (locale: SupportedLocale) => void;
  appearance: SiteAppearance;
  setAppearance: (appearance: SiteAppearance) => void;
  site: SiteLocaleData | null;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  retry: () => void;
}

const SiteContext = createContext<SiteContextValue>({
  locale: "en",
  localeReady: false,
  setLocale: () => {},
  appearance: defaultAppearance,
  setAppearance: () => {},
  site: null,
  isLoading: true,
  isError: false,
  error: null,
  retry: () => {},
});

const LOCALE_STORAGE_KEY = "aam_web_locale";
const APPEARANCE_STORAGE_KEY = "aam_web_appearance";

export const SiteProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [localeReady, setLocaleReady] = useState(false);
  const [locale, setLocaleState] = useState<SupportedLocale>("en");
  const [appearance, setAppearanceState] = useState(defaultAppearance);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
      if (saved === "bn" || saved === "en") {
        setLocaleState(saved);
      }

      const storedAppearance = localStorage.getItem(APPEARANCE_STORAGE_KEY);
      if (storedAppearance) {
        const { font, textSize } = JSON.parse(storedAppearance) ?? {};
        setAppearanceState({
          font: font === "sans" || font === "serif" ? font : "default",
          textSize: textSize === "small" || textSize === "large" ? textSize : "default",
        });
      }
    } catch {
      // Keep defaults if storage is unavailable or the stored preferences are invalid.
    } finally {
      setLocaleReady(true);
    }
  }, []);

  const setLocale = useCallback((nextLocale: SupportedLocale) => {
    setLocaleState(nextLocale);
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, nextLocale);
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const setAppearance = useCallback((nextAppearance: SiteAppearance) => {
    setAppearanceState(nextAppearance);
    try {
      localStorage.setItem(APPEARANCE_STORAGE_KEY, JSON.stringify(nextAppearance));
    } catch {
      // The preferences still apply to the current session.
    }
  }, []);

  useEffect(() => {
    if (!localeReady) return;

    document.documentElement.dataset.siteFont = appearance.font;
    document.documentElement.dataset.siteTextSize = appearance.textSize;
  }, [appearance, localeReady]);

  const { data, isLoading, isError, error, refetch } = useSiteQuery(locale, {
    enabled: localeReady,
  });
  const { data: resume } = useQuery({
    queryKey: ["public-resume"],
    queryFn: async () =>
      (await apiClient.get<{ available: boolean }>("/api/v1/resume/status")).data,
    staleTime: 15_000,
    enabled: localeReady,
  });
  const site = useMemo(
    () =>
      data?.data
        ? {
            ...data.data,
            meta: { ...data.data.meta, cvUrl: resume?.available ? "/resume.pdf" : "" },
          }
        : null,
    [data, resume]
  );

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = locale;
      if (window.location.pathname === "/" && site?.meta?.defaultTitle) {
        document.title = site.meta.defaultTitle;
      }
    }
  }, [locale, site]);

  const retry = useCallback(() => {
    void refetch();
  }, [refetch]);

  return (
    <SiteContext.Provider
      value={{
        locale,
        localeReady,
        setLocale,
        appearance,
        setAppearance,
        site,
        isLoading: !localeReady || isLoading,
        isError,
        error: error ?? null,
        retry,
      }}
    >
      {!localeReady && <FullScreenLoader />}
      {children}
    </SiteContext.Provider>
  );
};

export function useSite() {
  return useContext(SiteContext);
}
