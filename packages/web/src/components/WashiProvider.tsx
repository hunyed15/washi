"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { getWashiMessages, type WashiLocale, type WashiLocaleMessages } from "@washi/core";

export type WashiThemePreference = "system" | "light" | "dark";
export type WashiPalette = "default" | "washi" | "gov-blue";
export type WashiDensity = "comfortable" | "compact";

export interface WashiContextValue {
  locale: WashiLocale;
  messages: WashiLocaleMessages;
  density: WashiDensity;
  dir: "ltr" | "rtl";
  theme: WashiThemePreference;
  resolvedTheme: "light" | "dark";
  palette: WashiPalette;
  setTheme: (next: WashiThemePreference) => void;
  setPalette: (next: WashiPalette) => void;
  setDensity: (next: WashiDensity) => void;
  setLocale: (next: WashiLocale) => void;
}

const noop = () => {};

const defaultValue: WashiContextValue = {
  locale: "zh-CN",
  messages: getWashiMessages("zh-CN"),
  density: "comfortable",
  dir: "ltr",
  theme: "light",
  resolvedTheme: "light",
  palette: "default",
  setTheme: noop,
  setPalette: noop,
  setDensity: noop,
  setLocale: noop,
};

const WashiContext = createContext<WashiContextValue>(defaultValue);

function safeReadStorage(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

function safeWriteStorage(key: string, value: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage?.setItem(key, value);
  } catch {
    // Ignore storage quota or sandboxed iframe SecurityError
  }
}

function detectDomDark(): boolean {
  if (typeof document === "undefined") return false;
  const el = document.documentElement;
  return el.dataset.theme === "dark" || el.classList.contains("dark");
}

function detectSystemDark(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

/**
 * Reactively detects whether the document is currently in dark mode
 * (observes both `[data-theme="dark"]` and `.dark` on `document.documentElement`).
 */
export function useIsDarkMode(): boolean {
  const [dark, setDark] = useState<boolean>(false);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const sync = () => setDark(detectDomDark());
    sync();
    if (typeof MutationObserver === "undefined") return;
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme", "class"],
    });
    return () => obs.disconnect();
  }, []);

  return dark;
}

export interface WashiProviderProps {
  locale?: WashiLocale;
  density?: WashiDensity;
  dir?: "ltr" | "rtl";
  /** Optional managed theme; when provided, WashiProvider syncs `data-theme` & `.dark` on `<html>` */
  theme?: WashiThemePreference;
  /** Optional managed palette; when provided, WashiProvider syncs `data-palette` on `<html>` */
  palette?: WashiPalette;
  /** Optional localStorage prefix to persist user theme/palette/density preferences */
  storageKey?: string;
  children: ReactNode;
}

export function WashiProvider({
  locale: localeProp = "zh-CN",
  density: densityProp,
  dir = "ltr",
  theme: themeProp,
  palette: paletteProp,
  storageKey,
  children,
}: WashiProviderProps) {
  // Deterministic SSR-safe initial state (client preferences hydrate inside useEffect)
  const [locale, setLocaleState] = useState<WashiLocale>(localeProp);
  const [density, setDensityState] = useState<WashiDensity>(densityProp ?? "comfortable");
  const [theme, setThemeState] = useState<WashiThemePreference>(themeProp ?? "light");
  const [palette, setPaletteState] = useState<WashiPalette>(paletteProp ?? "default");
  const [systemDark, setSystemDark] = useState<boolean>(false);
  const [hydrated, setHydrated] = useState<boolean>(!storageKey);
  const [domManagedTheme, setDomManagedTheme] = useState<boolean>(
    themeProp !== undefined || Boolean(storageKey)
  );
  const [domManagedPalette, setDomManagedPalette] = useState<boolean>(
    paletteProp !== undefined || Boolean(storageKey)
  );
  const hydratedRef = useRef(false);

  // Hydrate client-side storage & DOM/OS dark preference once after mount (zero SSR hydration mismatch)
  useEffect(() => {
    if (hydratedRef.current) return;
    hydratedRef.current = true;
    setSystemDark(detectSystemDark());

    if (storageKey) {
      if (themeProp === undefined) {
        const savedTheme = safeReadStorage(`${storageKey}-theme`);
        if (savedTheme === "light" || savedTheme === "dark" || savedTheme === "system") {
          setThemeState(savedTheme);
        } else if (detectDomDark()) {
          setThemeState("dark");
        }
      }
      if (paletteProp === undefined) {
        const savedPalette = safeReadStorage(`${storageKey}-palette`);
        if (savedPalette === "default" || savedPalette === "washi" || savedPalette === "gov-blue") {
          setPaletteState(savedPalette);
        }
      }
      if (densityProp === undefined) {
        const savedDensity = safeReadStorage(`${storageKey}-density`);
        if (savedDensity === "comfortable" || savedDensity === "compact") {
          setDensityState(savedDensity);
        }
      }
      setHydrated(true);
    } else if (themeProp === undefined && detectDomDark()) {
      setThemeState("dark");
    }
  }, [storageKey, themeProp, paletteProp, densityProp]);

  useEffect(() => {
    setLocaleState(localeProp);
  }, [localeProp]);

  useEffect(() => {
    if (densityProp !== undefined) {
      setDensityState(densityProp);
    }
  }, [densityProp]);

  useEffect(() => {
    if (themeProp !== undefined) {
      setThemeState(themeProp);
      setDomManagedTheme(true);
    }
  }, [themeProp]);

  useEffect(() => {
    if (paletteProp !== undefined) {
      setPaletteState(paletteProp);
      setDomManagedPalette(true);
    }
  }, [paletteProp]);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    setSystemDark(mq.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  const resolvedTheme: "light" | "dark" =
    theme === "system" ? (systemDark ? "dark" : "light") : theme;

  useEffect(() => {
    if (!hydrated || !domManagedTheme || typeof document === "undefined") return;
    const root = document.documentElement;
    root.dataset.theme = resolvedTheme;
    root.classList.toggle("dark", resolvedTheme === "dark");
    root.classList.toggle("light", resolvedTheme === "light");
  }, [hydrated, domManagedTheme, resolvedTheme]);

  useEffect(() => {
    if (!hydrated || !domManagedPalette || typeof document === "undefined") return;
    const root = document.documentElement;
    if (palette === "default") {
      delete root.dataset.palette;
    } else {
      root.dataset.palette = palette;
    }
  }, [hydrated, domManagedPalette, palette]);

  const setTheme = useCallback(
    (next: WashiThemePreference) => {
      setDomManagedTheme(true);
      setThemeState(next);
      if (storageKey) safeWriteStorage(`${storageKey}-theme`, next);
      if (typeof document !== "undefined") {
        const resolved = next === "system" ? (detectSystemDark() ? "dark" : "light") : next;
        document.documentElement.dataset.theme = resolved;
        document.documentElement.classList.toggle("dark", resolved === "dark");
        document.documentElement.classList.toggle("light", resolved === "light");
      }
    },
    [storageKey]
  );

  const setPalette = useCallback(
    (next: WashiPalette) => {
      setDomManagedPalette(true);
      setPaletteState(next);
      if (storageKey) safeWriteStorage(`${storageKey}-palette`, next);
      if (typeof document !== "undefined") {
        if (next === "default") delete document.documentElement.dataset.palette;
        else document.documentElement.dataset.palette = next;
      }
    },
    [storageKey]
  );

  const setDensity = useCallback(
    (next: WashiDensity) => {
      setDensityState(next);
      if (storageKey) safeWriteStorage(`${storageKey}-density`, next);
    },
    [storageKey]
  );

  const setLocale = useCallback((next: WashiLocale) => {
    setLocaleState(next);
  }, []);

  const value = useMemo<WashiContextValue>(
    () => ({
      locale,
      messages: getWashiMessages(locale),
      density,
      dir,
      theme,
      resolvedTheme,
      palette,
      setTheme,
      setPalette,
      setDensity,
      setLocale,
    }),
    [locale, density, dir, theme, resolvedTheme, palette, setTheme, setPalette, setDensity, setLocale]
  );

  return (
    <WashiContext.Provider value={value}>
      <div
        data-density={density}
        data-theme={domManagedTheme ? resolvedTheme : undefined}
        data-palette={palette !== "default" ? palette : undefined}
        dir={dir}
        className="contents"
      >
        {children}
      </div>
    </WashiContext.Provider>
  );
}

export function useWashi(): WashiContextValue {
  return useContext(WashiContext);
}
