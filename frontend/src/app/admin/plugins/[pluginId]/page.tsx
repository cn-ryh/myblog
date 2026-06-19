"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { getPlugin, getPluginConfig, getPluginSchema, updatePluginConfig, enablePlugin, disablePlugin, uninstallPlugin } from "@/lib/api/plugins";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { useI18n } from "@/contexts/i18n";
import type { PluginStateResponse } from "@/types";

export default function AdminPluginDetailPage() {
  const { t } = useI18n();
  const { pluginId } = useParams<{ pluginId: string }>();
  const router = useRouter();
  const [plugin, setPlugin] = useState<PluginStateResponse | null>(null);
  const [schema, setSchema] = useState<Record<string, any> | null>(null);
  const [configValues, setConfigValues] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    Promise.all([getPlugin(pluginId), getPluginConfig(pluginId), getPluginSchema(pluginId)])
      .then(([p, c, s]) => {
        if (p.success && p.data) setPlugin(p.data);
        if (c.success && c.data) {
          try { setConfigValues(JSON.parse(c.data)); } catch {}
        }
        if (s.success && s.data) {
          try { setSchema(JSON.parse(s.data)); } catch {}
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [pluginId]);

  const handleSaveConfig = async () => {
    setSaving(true);
    setMessage("");
    try {
      await updatePluginConfig(pluginId, { configJson: JSON.stringify(configValues) });
      setIsSuccess(true);
      setMessage(t("admin.pluginDetail.saved"));
    } catch (e: any) {
      setIsSuccess(false);
      setMessage(e.message || t("admin.pluginDetail.saveFailed"));
    }
    setSaving(false);
  };

  const handleEnable = async () => { try { await enablePlugin(pluginId); router.refresh(); } catch (e: any) { alert(e.message); } };
  const handleDisable = async () => { try { await disablePlugin(pluginId); router.refresh(); } catch (e: any) { alert(e.message); } };
  const handleUninstall = async () => {
    if (!confirm(t("admin.plugins.confirmUninstall"))) return;
    try { await uninstallPlugin(pluginId); router.push("/admin/plugins"); } catch (e: any) { alert(e.message); }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!plugin) {
    return <div className="p-4 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded">{t("admin.pluginDetail.notFound")}</div>;
  }

  const schemaProps = schema?.properties as Record<string, any> | undefined;

  return (
    <div>
      <div className="text-sm admin-text-muted mb-4">
        <Link href="/admin/plugins" className="hover:text-[var(--color-primary)]">{t("admin.pluginDetail.breadcrumb")}</Link> / {pluginId}
      </div>

      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="admin-page-title mb-1">{plugin.pluginName}</h1>
          <p className="text-sm admin-text-secondary">
            {t("admin.pluginDetail.pluginId")} {plugin.pluginId} | {t("admin.pluginDetail.version")} {plugin.version} | {t("admin.pluginDetail.status")}{" "}
            <span className={`inline-block px-2 py-0.5 text-xs rounded-full ${plugin.enabled ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300" : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300"}`}>
              {plugin.status}
            </span>
          </p>
          {plugin.errorMessage && <p className="text-sm text-red-500 dark:text-red-400 mt-1">{t("admin.pluginDetail.error")} {plugin.errorMessage}</p>}
        </div>
        <div className="flex gap-2">
          {!plugin.enabled && <button onClick={handleEnable} className="px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700">{t("admin.pluginDetail.enable")}</button>}
          {plugin.enabled && <button onClick={handleDisable} className="px-4 py-2 bg-yellow-600 text-white text-sm rounded-lg hover:bg-yellow-700">{t("admin.pluginDetail.disable")}</button>}
          <button onClick={handleUninstall} className="px-4 py-2 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700">{t("admin.pluginDetail.uninstall")}</button>
        </div>
      </div>

      {/* Configuration */}
      <div className="admin-card border rounded-lg p-6 mb-6">
        <h3 className="font-semibold mb-4">{t("admin.pluginDetail.configuration")}</h3>
        {message && (
          <div className={`p-3 mb-4 text-sm rounded border ${isSuccess ? "bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 border-green-200 dark:border-green-800" : "bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 border-red-200 dark:border-red-800"}`}>
            {message}
          </div>
        )}

        {schemaProps ? (
          <div className="max-w-md space-y-4">
            {Object.entries(schemaProps).map(([key, prop]: [string, any]) => (
              <div key={key}>
                <label className="block text-sm font-medium mb-1">{prop.title || key}</label>
                {prop.type === "boolean" ? (
                  <select
                    value={configValues[key] ? "true" : "false"}
                    onChange={(e) => setConfigValues({ ...configValues, [key]: e.target.value === "true" })}
                    className="w-full px-3 py-2 admin-input border rounded-lg text-sm"
                  >
                    <option value="true">{t("admin.pluginDetail.configEnabled")}</option>
                    <option value="false">{t("admin.pluginDetail.configDisabled")}</option>
                  </select>
                ) : (
                  <input
                    value={configValues[key] || ""}
                    onChange={(e) => setConfigValues({ ...configValues, [key]: e.target.value })}
                    className="w-full px-3 py-2 admin-input border rounded-lg text-sm"
                    placeholder={String(prop.default || "")}
                  />
                )}
              </div>
            ))}
          </div>
        ) : (
          <pre className="p-4 rounded-lg text-sm overflow-x-auto bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-200">{JSON.stringify(configValues, null, 2)}</pre>
        )}

        <button onClick={handleSaveConfig} disabled={saving} className="mt-4 px-4 py-2 admin-btn-primary text-sm rounded-lg disabled:opacity-50">
          {saving ? t("admin.pluginDetail.saving") : t("admin.pluginDetail.saveConfig")}
        </button>
      </div>

      {/* Info */}
      <div className="admin-card border rounded-lg p-6">
        <h3 className="font-semibold mb-4">{t("admin.pluginDetail.info")}</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <div className="text-xs admin-text-muted uppercase tracking-wider mb-1">{t("admin.pluginDetail.installedAt")}</div>
            <div className="text-sm font-medium">{plugin.installedAt ? new Date(plugin.installedAt).toLocaleString() : "-"}</div>
          </div>
          <div>
            <div className="text-xs admin-text-muted uppercase tracking-wider mb-1">{t("admin.pluginDetail.lastStarted")}</div>
            <div className="text-sm font-medium">{plugin.lastStartedAt ? new Date(plugin.lastStartedAt).toLocaleString() : "-"}</div>
          </div>
          <div>
            <div className="text-xs admin-text-muted uppercase tracking-wider mb-1">{t("admin.pluginDetail.lastStopped")}</div>
            <div className="text-sm font-medium">{plugin.lastStoppedAt ? new Date(plugin.lastStoppedAt).toLocaleString() : "-"}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
