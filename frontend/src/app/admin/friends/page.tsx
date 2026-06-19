"use client";

import { useEffect, useState } from "react";
import { getAdminFriendLinks, createFriendLink, updateFriendLink, deleteFriendLink } from "@/lib/api/friends";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { useI18n } from "@/contexts/i18n";
import type { FriendLinkResponse } from "@/types";

export default function AdminFriendsPage() {
  const { t } = useI18n();
  const [friends, setFriends] = useState<FriendLinkResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [formName, setFormName] = useState("");
  const [formUrl, setFormUrl] = useState("");
  const [formAvatar, setFormAvatar] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<FriendLinkResponse | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    const res = await getAdminFriendLinks();
    if (res.success && res.data) setFriends(res.data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditId(null); setFormName(""); setFormUrl(""); setFormAvatar(""); setFormDesc(""); setShowForm(true); };

  const openEdit = (f: FriendLinkResponse) => { setEditId(f.id); setFormName(f.name); setFormUrl(f.url); setFormAvatar(f.avatar || ""); setFormDesc(f.description || ""); setShowForm(true); };

  const handleSave = async () => {
    if (!formName.trim() || !formUrl.trim()) return;
    setSaving(true);
    try {
      const data = { name: formName, url: formUrl, avatar: formAvatar || undefined, description: formDesc || undefined };
      if (editId) await updateFriendLink(editId, data);
      else await createFriendLink(data);
      setShowForm(false);
      load();
    } catch (e: any) { alert(e.message || t("admin.friends.saveFailed")); }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteFriendLink(deleteTarget.id);
      setDeleteTarget(null);
      load();
    } catch (e: any) { alert(e.message || t("admin.friends.deleteFailed")); }
    setDeleting(false);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="admin-page-title mb-0">{t("admin.friends.title")}</h1>
        <button onClick={openCreate} className="px-4 py-2 admin-btn-primary text-sm rounded-lg">+ {t("admin.friends.new")}</button>
      </div>

      {showForm && (
        <div className="admin-card border rounded-lg p-6 mb-6 max-w-md">
          <h3 className="font-semibold mb-4">{editId ? t("admin.friends.formEdit") : t("admin.friends.formNew")}</h3>
          <div className="mb-3">
            <label className="block text-sm font-medium mb-1">{t("admin.friends.formName")}</label>
            <input value={formName} onChange={(e) => setFormName(e.target.value)} className="w-full px-3 py-2 admin-input border rounded-lg text-sm" required />
          </div>
          <div className="mb-3">
            <label className="block text-sm font-medium mb-1">{t("admin.friends.formUrl")}</label>
            <input value={formUrl} onChange={(e) => setFormUrl(e.target.value)} className="w-full px-3 py-2 admin-input border rounded-lg text-sm" placeholder={t("admin.friends.placeholderUrl")} required />
          </div>
          <div className="mb-3">
            <label className="block text-sm font-medium mb-1">{t("admin.friends.formAvatar")}</label>
            <input value={formAvatar} onChange={(e) => setFormAvatar(e.target.value)} className="w-full px-3 py-2 admin-input border rounded-lg text-sm" placeholder={t("admin.friends.placeholderAvatar")} />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">{t("admin.friends.formDescription")}</label>
            <input value={formDesc} onChange={(e) => setFormDesc(e.target.value)} className="w-full px-3 py-2 admin-input border rounded-lg text-sm" />
          </div>
          <div className="flex gap-2">
            <button onClick={handleSave} disabled={saving} className="px-4 py-2 admin-btn-primary text-sm rounded-lg disabled:opacity-50">
              {saving ? t("admin.friends.saving") : t("admin.friends.save")}
            </button>
            <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm border border-[var(--color-border)] rounded-lg hover:bg-[var(--color-bg-hover)]">{t("admin.friends.cancel")}</button>
          </div>
        </div>
      )}

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="admin-card border rounded-lg overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="text-xs uppercase admin-text-secondary admin-card-header">
                <th className="text-left px-4 py-3">{t("admin.friends.tableAvatar")}</th>
                <th className="text-left px-4 py-3">{t("admin.friends.tableName")}</th>
                <th className="text-left px-4 py-3">{t("admin.friends.tableUrl")}</th>
                <th className="text-left px-4 py-3">{t("admin.friends.tableDescription")}</th>
                <th className="text-left px-4 py-3">{t("admin.friends.tableActions")}</th>
              </tr>
            </thead>
            <tbody>
              {friends.map((f) => (
                <tr key={f.id} className="border-t border-[var(--color-border)] admin-table-row">
                  <td className="px-4 py-3 text-xl">{f.avatar || "🔗"}</td>
                  <td className="px-4 py-3 font-medium text-sm">{f.name}</td>
                  <td className="px-4 py-3 text-sm text-blue-500 truncate max-w-[200px]">
                    <a href={f.url} target="_blank" rel="noopener noreferrer">{f.url}</a>
                  </td>
                  <td className="px-4 py-3 text-sm admin-text-secondary">{f.description || "-"}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button onClick={() => openEdit(f)} className="px-2 py-1 text-xs border border-[var(--color-border)] rounded hover:bg-[var(--color-bg-hover)]">{t("admin.friends.edit")}</button>
                      <button onClick={() => setDeleteTarget(f)} className="px-2 py-1 text-xs border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded hover:bg-red-50 dark:hover:bg-red-900/30">{t("admin.friends.delete")}</button>
                    </div>
                  </td>
                </tr>
              ))}
              {friends.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-sm admin-text-muted">{t("admin.friends.noData")}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title={t("admin.friends.confirmDelete")}
        message={deleteTarget ? t("admin.friends.confirmDeleteMessage").replace("{name}", deleteTarget.name) : ""}
        confirmLabel={t("admin.friends.delete")}
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  );
}
