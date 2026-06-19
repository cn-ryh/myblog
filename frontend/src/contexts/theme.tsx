"use client";

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode, type ComponentType } from "react";
import client from "@/lib/client";

// ===== Theme Type Definitions =====
export interface ThemeDefinition {
  id: string;
  name: string;
  description: string;
  version: string;
  author: string;
  previewImage?: string;
  components: Record<string, ComponentType<any>>;
  cssVariables?: Record<string, string>;
  darkMode?: {
    cssVariables: Record<string, string>;
  };
}

// ===== Theme Registry =====
const themeRegistry = new Map<string, ThemeDefinition>();

export function registerTheme(theme: ThemeDefinition) {
  themeRegistry.set(theme.id, theme);
}

export function getRegisteredThemes(): ThemeDefinition[] {
  return Array.from(themeRegistry.values());
}

export function getTheme(id: string): ThemeDefinition | undefined {
  return themeRegistry.get(id);
}

// Register built-in themes immediately at module load time
import defaultThemeDef from "@/themes/default";
import magazineThemeDef from "@/themes/magazine";
import animeThemeDef from "@/themes/anime";
registerTheme(defaultThemeDef);
registerTheme(magazineThemeDef);
registerTheme(animeThemeDef);

// ===== Dark mode CSS variable overrides from anime theme =====
const DARK_CSS_VARS: Record<string, string> = {
  "--color-bg": "#0f0f14",
  "--color-bg-secondary": "#1a1a24",
  "--color-card": "#1e1e2e",
  "--color-card-hover": "#262636",
  "--color-text": "#e0e0e8",
  "--color-text-secondary": "#a0a0b0",
  "--color-border": "#2a2a3a",
  "--color-primary": "#c084fc",
  "--color-primary-dark": "#a855f7",
  "--color-primary-light": "#d8b4fe",
};

function applyCssVariables(vars: Record<string, string>) {
  const root = document.documentElement;
  Object.entries(vars).forEach(([k, v]) => {
    root.style.setProperty(k, v);
  });
}

function removeCssVariables(vars: Record<string, string>) {
  const root = document.documentElement;
  Object.keys(vars).forEach((k) => {
    root.style.removeProperty(k);
  });
}

function applyDarkMode(enabled: boolean, themeDef: ThemeDefinition) {
  if (enabled) {
    document.documentElement.classList.add("dark");
    // Apply dark CSS vars from theme if available, else default dark vars
    applyCssVariables(themeDef.darkMode?.cssVariables || DARK_CSS_VARS);
  } else {
    document.documentElement.classList.remove("dark");
    removeCssVariables(themeDef.darkMode?.cssVariables || DARK_CSS_VARS);
  }
}

// ===== Context =====
interface ThemeContextType {
  currentThemeId: string;
  theme: ThemeDefinition;
  setTheme: (id: string) => void;
  resolveComponent: (key: string) => ComponentType<any>;
  availableThemes: ThemeDefinition[];
  themeMode: "light" | "dark";
  setThemeMode: (mode: "light" | "dark") => void;
}

const ThemeContext = createContext<ThemeContextType>({
  currentThemeId: "default",
  theme: { id: "", name: "", description: "", version: "", author: "", components: {} },
  setTheme: () => {},
  resolveComponent: () => (() => null) as unknown as ComponentType<any>,
  availableThemes: [],
  themeMode: "light",
  setThemeMode: () => {},
});

export function ThemeProvider({
  children,
  defaultTheme = "default",
}: {
  children: ReactNode;
  defaultTheme?: string;
}) {
  const [currentThemeId, setCurrentThemeId] = useState(defaultTheme);
  const [availableThemes, setAvailableThemes] = useState<ThemeDefinition[]>([]);
  const [themeMode, setThemeModeState] = useState<"light" | "dark">("light");
  const [initialized, setInitialized] = useState(false);

  // Initialize: read from localStorage (instant cache), then fetch from API (authoritative)
  useEffect(() => {
    const stored = localStorage.getItem("blog_theme");
    if (stored && themeRegistry.has(stored)) {
      setCurrentThemeId(stored);
    }
    setAvailableThemes(getRegisteredThemes());

    // Read cached theme mode
    const storedMode = localStorage.getItem("blog_theme_mode");
    if (storedMode === "dark" || storedMode === "light") {
      setThemeModeState(storedMode);
    }

    // Fetch authoritative settings from backend
    client.get("/settings/public").then((res) => {
      const data = res.data?.data;
      if (data) {
        const serverTheme = data["blog_theme"];
        if (serverTheme && typeof serverTheme === "string" && themeRegistry.has(serverTheme)) {
          setCurrentThemeId(serverTheme);
          localStorage.setItem("blog_theme", serverTheme);
        }
        const serverMode = data["blog_theme_mode"];
        if (serverMode === "dark" || serverMode === "light") {
          setThemeModeState(serverMode);
          localStorage.setItem("blog_theme_mode", serverMode);
        }
      }
    }).catch(() => {
      // Silently fall back to localStorage values
    }).finally(() => {
      setInitialized(true);
    });
  }, []);

  // Apply CSS variables and dark mode whenever theme or mode changes
  useEffect(() => {
    const theme = themeRegistry.get(currentThemeId);
    if (theme) {
      // Apply theme CSS variables
      if (theme.cssVariables) {
        applyCssVariables(theme.cssVariables);
      }
      // Apply dark mode based on current mode
      applyDarkMode(themeMode === "dark", theme);
    }
  }, [currentThemeId, themeMode]);

  const setTheme = useCallback((id: string) => {
    if (themeRegistry.has(id)) {
      setCurrentThemeId(id);
      localStorage.setItem("blog_theme", id);
    }
  }, []);

  const setThemeMode = useCallback((mode: "light" | "dark") => {
    setThemeModeState(mode);
    localStorage.setItem("blog_theme_mode", mode);
  }, []);

  const theme = themeRegistry.get(currentThemeId) || themeRegistry.get("default")!;
  const fallbackTheme = themeRegistry.get("default");

  const resolveComponent = useCallback(
    (key: string): ComponentType<any> => {
      // 1. Try active theme
      if (theme.components[key]) return theme.components[key];
      // 2. Fallback to default
      if (fallbackTheme?.components[key]) return fallbackTheme.components[key];
      // 3. Return a minimal placeholder
      return () => <div className="p-4 text-red-500">Missing component: {key}</div>;
    },
    [theme, fallbackTheme]
  );

  return (
    <ThemeContext.Provider
      value={{ currentThemeId, theme, setTheme, resolveComponent, availableThemes, themeMode, setThemeMode }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
