"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { getWashiMessages, type WashiLocale, type WashiLocaleMessages } from "@washi/core";

export interface WashiContextValue {
  locale: WashiLocale;
  messages: WashiLocaleMessages;
  density: "comfortable" | "compact";
  dir: "ltr" | "rtl";
}

const defaultValue: WashiContextValue = {
  locale: "zh-CN",
  messages: getWashiMessages("zh-CN"),
  density: "comfortable",
  dir: "ltr",
};

const WashiContext = createContext<WashiContextValue>(defaultValue);

export interface WashiProviderProps {
  locale?: WashiLocale;
  density?: "comfortable" | "compact";
  dir?: "ltr" | "rtl";
  children: ReactNode;
}

export function WashiProvider({
  locale = "zh-CN",
  density = "comfortable",
  dir = "ltr",
  children,
}: WashiProviderProps) {
  const value = useMemo<WashiContextValue>(
    () => ({
      locale,
      messages: getWashiMessages(locale),
      density,
      dir,
    }),
    [locale, density, dir]
  );

  return (
    <WashiContext.Provider value={value}>
      <div data-density={density} dir={dir} className="contents">
        {children}
      </div>
    </WashiContext.Provider>
  );
}

export function useWashi(): WashiContextValue {
  return useContext(WashiContext);
}
