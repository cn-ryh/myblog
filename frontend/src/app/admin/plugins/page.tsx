"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { getPlugins, installPlugin, enablePlugin, disablePlugin, uninstallPlugin } from "@/lib/api/plugins";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { useI18n } from "@/contexts/i18n";
import type { PluginStateResponse } from "@/types";

export default function AdminPluginsPage() {
  const { t } = useI18n();
  const [plugins, setPlugins] = useState<PluginStateResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const load = async () => {
    setLoading(true);
    const res = await getPlugins();
    if (res.success && res.data) setPlugins(res.data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleInstall = async () => {
    const file = fileRef.current?.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError("");
    try {
      await installPlugin(file);
      if (fileRef.current) fileRef.current.value = "";
      load();
    } catch (e: any) {
      setUploadError(e.message || t("admin.plugins.installFailed"));
    }
    setUploading(false);
  };

  const handleEnable = async (id: string) => { try { await enablePlugin(id); load(); } catch (e: any) { alert(e.message); } };
  const handleDisable = async (id: string) => { try { await disablePlugin(id); load(); } catch (e: any) { alert(e.message); } };
  const handleUninstall = async (id: string) => {
    if (!confirm(t("admin.plugins.confirmUninstall"))) return;
    try { await uninstallPlugin(id); load(); } catch (e: any) { alert(e.message); }
  };

  const badgeClass = (status: string) => {
    switch (status) {
      case "ENABLED": return "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300";
      case "DISABLED": return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300";
      case "INSTALLED": return "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300";
      case "FAILED": return "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300";
      default: return "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300";
    }
  };

  return (
    <div>
      <h1 className="admin-page-title">{t("admin.plugins.title")}</h1>

      {/* Upload */}
      <div className="admin-card border rounded-lg p-6 mb-6">
        <h3 className="font-semibold mb-3">{t("admin.plugins.install")}</h3>
        {uploadError && <div className="p-3 mb-3 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded">{uploadError}</div>}
        <div className="flex gap-2 items-center">
          <input ref={fileRef} type="file" accept=".jar" className="text-sm" />
          <button onClick={handleInstall} disabled={uploading} className="px-4 py-2 admin-btn-primary text-sm rounded-lg disabled:opacity-50">
            {uploading ? t("admin.plugins.installing") : t("admin.plugins.upload")}
          </button>
        </div>
        <p className="text-xs admin-text-muted mt-2">{t("admin.plugins.uploadHint")}</p>
      </div>

      {/* List */}
      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="admin-card border rounded-lg overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="text-xs uppercase admin-text-secondary admin-card-header">
                <th className="text-left px-4 py-3">{t("admin.plugins.tablePlugin")}</th>
                <th className="text-left px-4 py-3">{t("admin.plugins.tableVersion")}</th>
                <th className="text-left px-4 py-3">{t("admin.plugins.tableStatus")}</th>
                <th className="text-left px-4 py-3">{t("admin.plugins.tableEnabled")}</th>
                <th className="text-left px-4 py-3">{t("admin.plugins.tableActions")}</th>
              </tr>
            </thead>
            <tbody>
              {plugins.map((p) => (
                <tr key={p.id} className="border-t border-[var(--color-border)] admin-table-row">
                  <td className="px-4 py-3">
                    <Link href={`/admin/plugins/${p.pluginId}`} className="font-medium text-sm hover:text-[var(--color-primary)]">{p.pluginName}</Link>
                    <div className="text-xs admin-text-muted">{p.pluginId}</div>
                  </td>
                  <td className="px-4 py-3 text-sm admin-text-secondary">{p.version}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-block px-2 py-0.5 text-xs rounded-full ${badgeClass(p.status)}`}>{p.status}</span>
                  </td>
                  <td className="px-4 py-3 text-sm admin-text-secondary">{p.enabled ? t("admin.plugins.yes") : t("admin.plugins.no")}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1 flex-wrap">
                      <Link href={`/admin/plugins/${p.pluginId}`} className="px-2 py-1 text-xs border border-[var(--color-border)] rounded hover:bg-[var(--color-bg-hover)]">{t("admin.plugins.detail")}</Link>
                      {!p.enabled && <button onClick={() => handleEnable(p.pluginId)} className="px-2 py-1 text-xs border border-green-200 dark:border-green-800 text-green-600 dark:text-green-400 rounded hover:bg-green-50 dark:hover:bg-green-900/30">{t("admin.plugins.enable")}</button>}
                      {p.enabled && <button onClick={() => handleDisable(p.pluginId)} className="px-2 py-1 text-xs border border-yellow-200 dark:border-yellow-800 text-yellow-600 dark:text-yellow-400 rounded hover:bg-yellow-50 dark:hover:bg-yellow-900/30">{t("admin.plugins.disable")}</button>}
                      <button onClick={() => handleUninstall(p.pluginId)} className="px-2 py-1 text-xs border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded hover:bg-red-50 dark:hover:bg-red-900/30">{t("admin.plugins.uninstall")}</button>
                    </div>
                  </td>
                </tr>
              ))}
              {plugins.length === 0 && (
                <tr><td colSpan={5} className="text-center py-8 admin-text-muted">{t("admin.plugins.noData")}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
