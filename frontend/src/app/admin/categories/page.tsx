"use client";

import { useEffect, useState } from "react";
import { getAdminCategories, createCategory, updateCategory, deleteCategory } from "@/lib/api/categories";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { useI18n } from "@/contexts/i18n";
import type { CategoryResponse } from "@/types";

export default function AdminCategoriesPage() {
  const { t } = useI18n();
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [formName, setFormName] = useState("");
  const [formSlug, setFormSlug] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CategoryResponse | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    const res = await getAdminCategories();
    if (res.success && res.data) setCategories(res.data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditId(null); setFormName(""); setFormSlug(""); setFormDesc(""); setShowForm(true); };

  const openEdit = (c: CategoryResponse) => { setEditId(c.id); setFormName(c.name); setFormSlug(c.slug); setFormDesc(c.description || ""); setShowForm(true); };

  const handleSave = async () => {
    if (!formName.trim()) return;
    setSaving(true);
    try {
      const data = { name: formName, slug: formSlug || undefined, description: formDesc || undefined };
      if (editId) await updateCategory(editId, data);
      else await createCategory(data);
      setShowForm(false);
      load();
    } catch (e: any) { alert(e.message || t("admin.categories.saveFailed")); }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteCategory(deleteTarget.id);
      setDeleteTarget(null);
      load();
    } catch (e: any) { alert(e.message || t("admin.categories.deleteFailed")); }
    setDeleting(false);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="admin-page-title mb-0">{t("admin.categories.title")}</h1>
        <button onClick={openCreate} className="px-4 py-2 admin-btn-primary text-sm rounded-lg">+ {t("admin.categories.new")}</button>
      </div>

      {showForm && (
        <div className="admin-card border rounded-lg p-6 mb-6 max-w-md">
          <h3 className="font-semibold mb-4">{editId ? t("admin.categories.formEdit") : t("admin.categories.formNew")}</h3>
          <div className="mb-3">
            <label className="block text-sm font-medium mb-1">{t("admin.categories.name")} *</label>
            <input value={formName} onChange={(e) => setFormName(e.target.value)} className="w-full px-3 py-2 admin-input border rounded-lg text-sm" required />
          </div>
          <div className="mb-3">
            <label className="block text-sm font-medium mb-1">{t("admin.categories.slug")}</label>
            <input value={formSlug} onChange={(e) => setFormSlug(e.target.value)} className="w-full px-3 py-2 admin-input border rounded-lg text-sm" placeholder={t("admin.categories.placeholderSlug")} />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">{t("admin.categories.description")}</label>
            <input value={formDesc} onChange={(e) => setFormDesc(e.target.value)} className="w-full px-3 py-2 admin-input border rounded-lg text-sm" />
          </div>
          <div className="flex gap-2">
            <button onClick={handleSave} disabled={saving} className="px-4 py-2 admin-btn-primary text-sm rounded-lg disabled:opacity-50">
              {saving ? t("admin.categories.saving") : t("admin.categories.save")}
            </button>
            <button onClick={() => setShowForm(false)} className="px-4 py-2 text-sm border border-[var(--color-border)] rounded-lg hover:bg-[var(--color-bg-hover)]">{t("admin.categories.cancel")}</button>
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
                <th className="text-left px-4 py-3">{t("admin.categories.tableName")}</th>
                <th className="text-left px-4 py-3">{t("admin.categories.tableSlug")}</th>
                <th className="text-left px-4 py-3">{t("admin.categories.tableDescription")}</th>
                <th className="text-left px-4 py-3">{t("admin.categories.tableActions")}</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr key={cat.id} className="border-t border-[var(--color-border)] admin-table-row">
                  <td className="px-4 py-3 font-medium text-sm">{cat.name}</td>
                  <td className="px-4 py-3 text-sm admin-text-secondary">{cat.slug}</td>
                  <td className="px-4 py-3 text-sm admin-text-secondary">{cat.description || "-"}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button onClick={() => openEdit(cat)} className="px-2 py-1 text-xs border border-[var(--color-border)] rounded hover:bg-[var(--color-bg-hover)]">{t("admin.categories.edit")}</button>
                      <button onClick={() => setDeleteTarget(cat)} className="px-2 py-1 text-xs border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded hover:bg-red-50 dark:hover:bg-red-900/30">{t("admin.categories.delete")}</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title={t("admin.categories.confirmDelete")}
        message={deleteTarget ? t("admin.categories.confirmDeleteMessage").replace("{name}", deleteTarget.name) : ""}
        confirmLabel={t("admin.categories.delete")}
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  );
}
