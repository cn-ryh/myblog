"use client";

import { useEffect, useState } from "react";
import { getAdminComments, deleteComment } from "@/lib/api/comments";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { useI18n } from "@/contexts/i18n";
import type { CommentResponse } from "@/types";

export default function AdminCommentsPage() {
  const { t } = useI18n();
  const [comments, setComments] = useState<CommentResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<CommentResponse | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    const res = await getAdminComments(0, 50);
    if (res.success && res.data) setComments(res.data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteComment(deleteTarget.id);
      setDeleteTarget(null);
      load();
    } catch (e: any) { alert(e.message || t("admin.comments.deleteFailed")); }
    setDeleting(false);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="admin-page-title mb-0">{t("admin.comments.title")}</h1>
        <button onClick={load} className="px-4 py-2 text-sm border border-[var(--color-border)] rounded-lg hover:bg-[var(--color-bg-hover)]">{t("admin.comments.refresh")}</button>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="admin-card border rounded-lg overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="text-xs uppercase admin-text-secondary admin-card-header">
                <th className="text-left px-4 py-3">{t("admin.comments.tableAuthor")}</th>
                <th className="text-left px-4 py-3">{t("admin.comments.tableContent")}</th>
                <th className="text-left px-4 py-3">{t("admin.comments.tablePostId")}</th>
                <th className="text-left px-4 py-3">{t("admin.comments.tableDate")}</th>
                <th className="text-left px-4 py-3">{t("admin.comments.tableActions")}</th>
              </tr>
            </thead>
            <tbody>
              {comments.map((c) => (
                <tr key={c.id} className="border-t border-[var(--color-border)] admin-table-row">
                  <td className="px-4 py-3 font-medium text-sm">
                    {c.author}
                    {c.email && <span className="block text-xs admin-text-muted">{c.email}</span>}
                  </td>
                  <td className="px-4 py-3 text-sm admin-text-secondary max-w-[300px] truncate">{c.content}</td>
                  <td className="px-4 py-3 text-sm admin-text-secondary">{c.postId}</td>
                  <td className="px-4 py-3 text-sm admin-text-muted">{new Date(c.createdAt).toLocaleDateString()}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => setDeleteTarget(c)}
                      className="px-2 py-1 text-xs border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded hover:bg-red-50 dark:hover:bg-red-900/30"
                    >
                      {t("admin.comments.delete")}
                    </button>
                  </td>
                </tr>
              ))}
              {comments.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-8 text-center text-sm admin-text-muted">{t("admin.comments.noData")}</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title={t("admin.comments.confirmDelete")}
        message={deleteTarget ? t("admin.comments.confirmDeleteMessage").replace("{author}", deleteTarget.author) : ""}
        confirmLabel={t("admin.comments.delete")}
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  );
}
