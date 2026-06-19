"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import Pagination from "@/components/public/Pagination";
import { getAllPosts, deletePost } from "@/lib/api/posts";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { useI18n } from "@/contexts/i18n";
import type { PostSummary } from "@/types";

export default function AdminPostsPage() {
  const { t } = useI18n();
  const [posts, setPosts] = useState<PostSummary[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<PostSummary | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async (p: number) => {
    setLoading(true);
    try {
      const res = await getAllPosts(p, 10);
      if (res.success && res.data) {
        setPosts(res.data.items);
        setTotalPages(res.data.totalPages);
        setTotal(res.data.total);
      }
    } catch {}
    setLoading(false);
  }, []);

  useEffect(() => { load(page); }, [page, load]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deletePost(deleteTarget.id);
      setDeleteTarget(null);
      load(page);
    } catch (e: any) {
      alert(e.message || t("admin.posts.deleteFailed"));
    } finally {
      setDeleting(false);
    }
  };

  const badgeClass = (status: string) => {
    switch (status) {
      case "PUBLISHED": return "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300";
      case "DRAFT": return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300";
      case "ARCHIVED": return "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300";
      default: return "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300";
    }
  };

  const statusLabel = (status: string) => {
    switch (status) {
      case "PUBLISHED": return t("admin.posts.statusPublished");
      case "DRAFT": return t("admin.posts.statusDraft");
      case "ARCHIVED": return t("admin.posts.statusArchived");
      default: return status;
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="admin-page-title mb-0">{t("admin.posts.title")} ({total})</h1>
        <Link
          href="/admin/posts/new"
          className="px-4 py-2 admin-btn-primary text-sm rounded-lg"
        >
          + {t("admin.posts.new")}
        </Link>
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="admin-card border rounded-lg overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="text-xs uppercase admin-text-secondary admin-card-header">
                <th className="text-left px-4 py-3">{t("admin.posts.tableTitle")}</th>
                <th className="text-left px-4 py-3">{t("admin.posts.tableStatus")}</th>
                <th className="text-left px-4 py-3">{t("admin.posts.tableCategory")}</th>
                <th className="text-left px-4 py-3">{t("admin.posts.tablePublished")}</th>
                <th className="text-left px-4 py-3">{t("admin.posts.tableActions")}</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post.id} className="border-t border-[var(--color-border)] admin-table-row">
                  <td className="px-4 py-3">
                    <Link href={`/admin/posts/${post.id}/edit`} className="font-medium text-sm hover:text-[var(--color-primary)]">
                      {post.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-block px-2 py-0.5 text-xs rounded-full ${badgeClass(post.status)}`}>
                      {statusLabel(post.status)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm admin-text-secondary">{post.category?.name || "-"}</td>
                  <td className="px-4 py-3 text-sm admin-text-secondary">
                    {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString() : "-"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <Link href={`/admin/posts/${post.id}/edit`} className="px-2 py-1 text-xs border border-[var(--color-border)] rounded hover:bg-[var(--color-bg-hover)]">
                        {t("admin.posts.edit")}
                      </Link>
                      <button onClick={() => setDeleteTarget(post)} className="px-2 py-1 text-xs border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded hover:bg-red-50 dark:hover:bg-red-900/30">
                        {t("admin.posts.delete")}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {posts.length === 0 && (
                <tr><td colSpan={5} className="text-center py-8 admin-text-muted">{t("admin.posts.noData")}</td></tr>
              )}
            </tbody>
          </table>
          <div className="p-4 border-t border-[var(--color-border)]">
            <Pagination page={page} totalPages={totalPages} onChange={setPage} />
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title={t("admin.posts.confirmDelete")}
        message={deleteTarget ? t("admin.posts.confirmDeleteMessage").replace("{title}", deleteTarget.title) : ""}
        confirmLabel={t("admin.posts.delete")}
        variant="danger"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  );
}
