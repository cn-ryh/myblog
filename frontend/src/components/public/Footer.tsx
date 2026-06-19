"use client";

import { useI18n } from "@/contexts/i18n";

export default function Footer() {
  const { t } = useI18n();

  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-bg-card)]">
      <div className="max-w-[var(--max-width)] mx-auto px-4 py-6 text-center">
        <p className="text-sm text-[var(--color-text-secondary)]">
          &copy; {new Date().getFullYear()} {t("footer.copyright")}
        </p>
        <p className="text-xs text-[var(--color-text-secondary)] mt-1">
          {t("footer.powered")}
        </p>
      </div>
    </footer>
  );
}
