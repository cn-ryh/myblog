"use client";

import { useEffect, useState } from "react";
import { getAdminSettings, updateSetting } from "@/lib/api/settings";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { useI18n } from "@/contexts/i18n";
import { useTheme } from "@/contexts/theme";
import type { SiteSettings } from "@/types";

const SETTING_KEY_LABELS: Record<string, string> = {
  site_title: "admin.settings.siteTitle",
  site_description: "admin.settings.siteDescription",
  site_keywords: "admin.settings.siteKeywords",
};

export default function AdminSettingsPage() {
  const { t } = useI18n();
  const { availableThemes, currentThemeId, setTheme, themeMode, setThemeMode } = useTheme();
  const [settings, setSettings] = useState<SiteSettings>({});
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [savingTheme, setSavingTheme] = useState(false);

  useEffect(() => {
    getAdminSettings()
      .then((res) => {
        if (res.success && res.data) {
          setSettings(res.data);
          setFormValues(Object.fromEntries(Object.entries(res.data).map(([k, v]) => [k, v])));
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (key: string) => {
    setSaving(true);
    setMessage("");
    try {
      await updateSetting({ key, valueJson: JSON.stringify(formValues[key]) });
      setIsSuccess(true);
      setMessage(t("admin.settings.saved"));
      setTimeout(() => setMessage(""), 2000);
    } catch (e: any) {
      setIsSuccess(false);
      setMessage(e.message || t("admin.settings.saveFailed"));
    }
    setSaving(false);
  };

  const handleThemeChange = async (themeId: string) => {
    setSavingTheme(true);
    try {
      await updateSetting({ key: "blog_theme", valueJson: JSON.stringify(themeId) });
      setTheme(themeId);
      setIsSuccess(true);
      setMessage(t("admin.settings.saved"));
      setTimeout(() => setMessage(""), 2000);
    } catch (e: any) {
      setIsSuccess(false);
      setMessage(e.message || t("admin.settings.saveFailed"));
    }
    setSavingTheme(false);
  };

  const handleThemeModeChange = async (mode: "light" | "dark") => {
    setSavingTheme(true);
    try {
      await updateSetting({ key: "blog_theme_mode", valueJson: JSON.stringify(mode) });
      setThemeMode(mode);
      setIsSuccess(true);
      setMessage(t("admin.settings.saved"));
      setTimeout(() => setMessage(""), 2000);
    } catch (e: any) {
      setIsSuccess(false);
      setMessage(e.message || t("admin.settings.saveFailed"));
    }
    setSavingTheme(false);
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div>
      <h1 className="admin-page-title">{t("admin.settings.title")}</h1>

      {message && (
        <div className={`p-3 mb-4 text-sm rounded border ${isSuccess ? "bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 border-green-200 dark:border-green-800" : "bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 border-red-200 dark:border-red-800"}`}>
          {message}
        </div>
      )}

      {/* Theme Settings */}
      <div className="admin-card border rounded-lg p-6 max-w-lg mb-6">
        <h2 className="font-semibold mb-4">{t("admin.settings.themeTitle")}</h2>
        <div className="mb-4">
          <label className="block text-sm font-medium mb-1">{t("admin.settings.siteTheme")}</label>
          <select
            value={currentThemeId}
            onChange={(e) => handleThemeChange(e.target.value)}
            disabled={savingTheme}
            className="w-full px-3 py-2 admin-input border rounded-lg text-sm disabled:opacity-50"
          >
            {availableThemes.map((th) => (
              <option key={th.id} value={th.id}>
                {th.name}
              </option>
            ))}
          </select>
        </div>
        <div className="mb-4">
          <label className="block text-sm font-medium mb-1">{t("admin.settings.themeMode")}</label>
          <div className="flex gap-2">
            <button
              onClick={() => handleThemeModeChange("light")}
              disabled={savingTheme}
              className={`px-4 py-2 text-sm rounded-lg border transition-colors ${
                themeMode === "light"
                  ? "bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-700"
                  : "border-[var(--color-border)] hover:bg-[var(--color-bg-hover)]"
              }`}
            >
              ☀️ {t("admin.settings.light")}
            </button>
            <button
              onClick={() => handleThemeModeChange("dark")}
              disabled={savingTheme}
              className={`px-4 py-2 text-sm rounded-lg border transition-colors ${
                themeMode === "dark"
                  ? "bg-gray-800 dark:bg-gray-700 text-white border-gray-800 dark:border-gray-600"
                  : "border-[var(--color-border)] hover:bg-[var(--color-bg-hover)]"
              }`}
            >
              🌙 {t("admin.settings.dark")}
            </button>
          </div>
        </div>
      </div>

      {/* Site Settings */}
      <div className="admin-card border rounded-lg p-6 max-w-lg">
        {Object.keys(settings).length === 0 ? (
          <p className="text-sm admin-text-muted">{t("admin.settings.noData")}</p>
        ) : (
          Object.entries(settings).map(([key]) => {
            if (key === "blog_theme" || key === "blog_theme_mode") return null;
            return (
              <div key={key} className="mb-4">
                <label className="block text-sm font-medium mb-1">
                  {SETTING_KEY_LABELS[key] ? t(SETTING_KEY_LABELS[key]) : key}
                </label>
                <div className="flex gap-2">
                  <input
                    value={formValues[key] || ""}
                    onChange={(e) => setFormValues({ ...formValues, [key]: e.target.value })}
                    className="flex-1 px-3 py-2 admin-input border rounded-lg text-sm"
                  />
                  <button
                    onClick={() => handleSave(key)}
                    disabled={saving}
                    className="px-4 py-2 admin-btn-primary text-sm rounded-lg disabled:opacity-50 whitespace-nowrap"
                  >
                    {t("admin.settings.save")}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
