"use client";

import { AuthProvider } from "@/contexts/auth";
import { I18nProvider } from "@/contexts/i18n";
import { ThemeProvider } from "@/contexts/theme";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <I18nProvider>
      <AuthProvider>
        <ThemeProvider defaultTheme="default">{children}</ThemeProvider>
      </AuthProvider>
    </I18nProvider>
  );
}
