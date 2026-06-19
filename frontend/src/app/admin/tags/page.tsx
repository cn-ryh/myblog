"use client";

import { useEffect, useState } from "react";
import { getAdminTags, createTag, updateTag, deleteTag } from "@/lib/api/tags";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { useI18n } from "@/contexts/i18n";
import type { TagResponse } from "@/types";

export default function AdminTagsPage() {
  const { t } = useI18n();
  const [tags, setTags] = useState<TagResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [formName, setFormName] = useState("");
  const [formSlug, setFormSlug] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    const res = await getAdminTags();
    if (res.success && res.data) setTags(res.data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditId(null); setFormName(""); setFormSlug(""); setShowForm(true); };

  const openEdit = (t: TagResponse) => { setEditId(t.id); setFormName(t.name); setFormSlug(t.slug); setShowForm(true); };

  const handleSave = async () => {
    if (!formName.trim()) return;
    setSaving(true);
    try {
      const data = { name: formName, slug: formSlug || undefined };
      if (editId) await updateTag(editId, data);
      else await createTag(data);
      setShowForm(false);
      load();
    } catch (e: any) { alert(e.message || t("admin.tags.saveFailed")); }
    setSaving(false);
  };

  const handleDelete = async (id: number) => {
    if (!confirm(t("admin.tags.confirmDelete"))) return;
    try { await deleteTag(id); load(); }
    catch (e: any) { alert(e.message || t("admin.tags.deleteFailed")); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="admin-page-title mb-0">{t("admin.tags.title")}</h1>
        <button onClick={openCreate} className="px-4 py-2 admin-btn-primary text-sm rounded-lg">+ {t("admin.tags.new")}</button>
      </div>

      {showForm && (
        <div className="admin-card border rounded-lg p-6 mb-6 max-w-sm">
          <h3 className="font-semibold mb-4">{editId ? t("admin.tags.formEdit") : t("admin.tags.formNew")}</h3>
          <div className="mb-3">
            <label className="block text-sm font-medium mb-1">{t("admin.tags.name")} *</label>
            <input value={formName} onChange={(e) => setFormName(e.target.value)} className="w-full px-3 py-2 admin-input border rounded-lg text-sm" required />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">{t("admin.tags.slug")}</label>
            <input value={formSlug} onChange={(e) => setFormSlug(e.target.value)} className="w-full px-3 py-2 admin-input border rounded-lg text-sm" placeholder={t("admin.tags.placeholderSlug")} />
          </div>
          <div className="flex gap-2">
            <button onClick={handleSave} disabled={saving} className="px-4 py-2 admin-btn-primary text-sm rounded-lg disabled:opacity-50">{saving ? t("admin.tags.saving") : t("admin.tags.save")}</button>
            <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm border border-[var(--color-border)] rounded-lg hover:bg-[var(--color-bg-hover)]">{t("admin.tags.cancel")}</button>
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
                <th className="text-left px-4 py-3">{t("admin.tags.tableName")}</th>
                <th className="text-left px-4 py-3">{t("admin.tags.tableSlug")}</th>
                <th className="text-left px-4 py-3">{t("admin.tags.tableActions")}</th>
              </tr>
            </thead>
            <tbody>
              {tags.map((tag) => (
                <tr key={tag.id} className="border-t border-[var(--color-border)] admin-table-row">
                  <td className="px-4 py-3 font-medium text-sm">{tag.name}</td>
                  <td className="px-4 py-3 text-sm admin-text-secondary">{tag.slug}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button onClick={() => openEdit(tag)} className="px-2 py-1 text-xs border border-[var(--color-border)] rounded hover:bg-[var(--color-bg-hover)]">{t("admin.tags.edit")}</button>
                      <button onClick={() => handleDelete(tag.id)} className="px-2 py-1 text-xs border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded hover:bg-red-50 dark:hover:bg-red-900/30">{t("admin.tags.delete")}</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
