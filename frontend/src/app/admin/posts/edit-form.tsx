"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createPost, updatePost, getPostById } from "@/lib/api/posts";
import { getAdminCategories } from "@/lib/api/categories";
import { getAdminTags } from "@/lib/api/tags";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { useI18n } from "@/contexts/i18n";
import type { CategoryResponse, TagResponse } from "@/types";

export function PostEditPage({ postId }: { postId?: number }) {
  const { t } = useI18n();
  const router = useRouter();
  const isEdit = !!postId;

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [contentFormat, setContentFormat] = useState<"MARKDOWN" | "HTML">("MARKDOWN");
  const [coverImage, setCoverImage] = useState("");
  const [status, setStatus] = useState<"DRAFT" | "PUBLISHED" | "ARCHIVED">("DRAFT");
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [tagIds, setTagIds] = useState<number[]>([]);

  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [tags, setTags] = useState<TagResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [confirmAction, setConfirmAction] = useState<"PUBLISHED" | "ARCHIVED" | null>(null);

  useEffect(() => {
    Promise.all([getAdminCategories(), getAdminTags()])
      .then(([c, t]) => {
        if (c.success && c.data) setCategories(c.data);
        if (t.success && t.data) setTags(t.data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (postId) {
      getPostById(postId)
        .then((res) => {
          if (res.success && res.data) {
            const p = res.data;
            setTitle(p.title);
            setSlug(p.slug);
            setSummary(p.summary || "");
            setContent(p.content);
            setContentFormat(p.contentFormat);
            setCoverImage(p.coverImage || "");
            setStatus(p.status);
            setCategoryId(p.category?.id || null);
            setTagIds(p.tags?.map((t) => t.id) || []);
          }
        })
        .catch(() => {})
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [postId]);

  const toggleTag = (id: number) => {
    setTagIds((prev) => prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]);
  };

  const saveWithStatus = async (targetStatus: "DRAFT" | "PUBLISHED" | "ARCHIVED") => {
    if (!title.trim()) { setError(t("admin.postEdit.titleRequired")); return; }
    setSaving(true);
    setError("");
    setConfirmAction(null);
    try {
      const data = {
        title,
        slug: slug || undefined,
        summary: summary || undefined,
        content,
        contentFormat,
        coverImage: coverImage || undefined,
        status: targetStatus,
        categoryId: categoryId || null,
        tagIds,
      };
      if (isEdit) {
        await updatePost(postId!, data);
      } else {
        await createPost(data);
      }
      router.push("/admin/posts");
    } catch (e: any) {
      setError(e.message || t("admin.postEdit.saveFailed"));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  const statusLabel = (s: string) => {
    switch (s) {
      case "DRAFT": return t("admin.posts.statusDraft");
      case "PUBLISHED": return t("admin.posts.statusPublished");
      case "ARCHIVED": return t("admin.posts.statusArchived");
      default: return s;
    }
  };

  const confirmMessage = () => {
    if (confirmAction === "PUBLISHED") {
      return status === "ARCHIVED"
        ? t("admin.postEdit.confirmPublishFromArchived")
        : t("admin.postEdit.confirmPublishGeneral");
    }
    return t("admin.postEdit.confirmArchiveMsg");
  };

  return (
    <div>
      <h1 className="admin-page-title">{isEdit ? t("admin.postEdit.update") : t("admin.postEdit.create")}</h1>

      {error && <div className="p-3 mb-4 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded">{error}</div>}

      {/* Confirmation dialog */}
      {confirmAction && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="admin-card border rounded-lg p-6 max-w-sm shadow-xl">
            <h3 className="text-lg font-semibold mb-2">
              {confirmAction === "PUBLISHED" ? t("admin.postEdit.confirmPublish") : t("admin.postEdit.confirmArchive")}
            </h3>
            <p className="text-sm admin-text-secondary mb-4">{confirmMessage()}</p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="px-4 py-2 text-sm border border-[var(--color-border)] rounded-lg hover:bg-[var(--color-bg-hover)]"
              >
                {t("admin.postEdit.cancel")}
              </button>
              <button
                type="button"
                onClick={() => saveWithStatus(confirmAction)}
                disabled={saving}
                className={`px-4 py-2 text-sm text-white rounded-lg disabled:opacity-50 ${
                  confirmAction === "PUBLISHED"
                    ? "admin-btn-primary"
                    : "bg-[var(--color-warning)] hover:brightness-90"
                }`}
              >
                {saving ? t("admin.postEdit.saving") : (confirmAction === "PUBLISHED" ? t("admin.postEdit.publish") : t("admin.postEdit.archive"))}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="admin-card border rounded-lg p-6 max-w-3xl">
        <form onSubmit={(e) => { e.preventDefault(); saveWithStatus(status); }}>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">{t("admin.postEdit.title")} *</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3 py-2 admin-input border rounded-lg text-sm" required placeholder={t("admin.postEdit.placeholderTitle")} />
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium mb-1">{t("admin.postEdit.slug")}</label>
              <input value={slug} onChange={(e) => setSlug(e.target.value)} className="w-full px-3 py-2 admin-input border rounded-lg text-sm" placeholder={t("admin.postEdit.placeholderSlug")} />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">{t("admin.postEdit.coverImage")}</label>
              <input value={coverImage} onChange={(e) => setCoverImage(e.target.value)} className="w-full px-3 py-2 admin-input border rounded-lg text-sm" placeholder={t("admin.postEdit.placeholderCoverImage")} />
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">{t("admin.postEdit.summary")}</label>
            <textarea value={summary} onChange={(e) => setSummary(e.target.value)} className="w-full px-3 py-2 admin-input border rounded-lg text-sm" rows={3} placeholder={t("admin.postEdit.placeholderSummary")} />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">{t("admin.postEdit.content")}</label>
            <div className="flex gap-1 mb-2">
              <button type="button" onClick={() => setContentFormat("MARKDOWN")} className={`px-3 py-1 text-xs rounded ${contentFormat === "MARKDOWN" ? "bg-[var(--color-primary)] text-white" : "border border-[var(--color-border)]"}`}>{t("admin.postEdit.markdown")}</button>
              <button type="button" onClick={() => setContentFormat("HTML")} className={`px-3 py-1 text-xs rounded ${contentFormat === "HTML" ? "bg-[var(--color-primary)] text-white" : "border border-[var(--color-border)]"}`}>{t("admin.postEdit.html")}</button>
            </div>
            <textarea value={content} onChange={(e) => setContent(e.target.value)} className="w-full px-3 py-2 admin-input border rounded-lg text-sm font-mono" rows={16} placeholder={contentFormat === "MARKDOWN" ? t("admin.postEdit.placeholderMarkdown") : t("admin.postEdit.placeholderHtml")} />
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium mb-1">{t("admin.postEdit.category")}</label>
              <select value={categoryId ?? ""} onChange={(e) => setCategoryId(e.target.value ? Number(e.target.value) : null)} className="w-full px-3 py-2 admin-input border rounded-lg text-sm">
                <option value="">{t("admin.postEdit.noneCategory")}</option>
                {categories.map((cat) => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">{t("admin.postEdit.tags")}</label>
              <div className="flex flex-wrap gap-2 pt-1">
                {tags.map((tag) => (
                  <label key={tag.id} className={`flex items-center gap-1 px-2 py-1 text-sm rounded cursor-pointer transition-colors ${tagIds.includes(tag.id) ? "bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 border border-blue-300 dark:border-blue-700" : "admin-input border"}`}>
                    <input type="checkbox" className="sr-only" checked={tagIds.includes(tag.id)} onChange={() => toggleTag(tag.id)} />
                    {tag.name}
                  </label>
                ))}
                {tags.length === 0 && <span className="text-sm admin-text-muted">{t("admin.postEdit.noTags")}</span>}
              </div>
            </div>
          </div>

          {/* Status indicator */}
          <div className="mb-4 flex items-center gap-2">
            <span className="text-sm admin-text-secondary">{t("admin.postEdit.currentStatus")}</span>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              status === "PUBLISHED" ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300" :
              status === "ARCHIVED" ? "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400" :
              "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"
            }`}>
              {statusLabel(status)}
            </span>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap gap-2 pt-4 border-t border-[var(--color-border)]">
            <button
              type="button"
              onClick={() => saveWithStatus("DRAFT")}
              disabled={saving}
              className="px-4 py-2 text-sm border border-[var(--color-border)] rounded-lg hover:bg-[var(--color-bg-hover)] disabled:opacity-50"
            >
              {saving ? t("admin.postEdit.saving") : t("admin.postEdit.saveDraft")}
            </button>
            <button
              type="button"
              onClick={() => {
                if (status === "DRAFT" || status === "ARCHIVED") {
                  setConfirmAction("PUBLISHED");
                } else {
                  saveWithStatus("PUBLISHED");
                }
              }}
              disabled={saving}
              className="px-4 py-2 text-sm admin-btn-primary rounded-lg disabled:opacity-50"
            >
              {saving ? t("admin.postEdit.saving") : t("admin.postEdit.publish")}
            </button>
            <button
              type="button"
              onClick={() => {
                if (status === "PUBLISHED") {
                  setConfirmAction("ARCHIVED");
                } else {
                  saveWithStatus("ARCHIVED");
                }
              }}
              disabled={saving}
              className="px-4 py-2 text-sm bg-[var(--color-warning)] text-white rounded-lg hover:brightness-90 disabled:opacity-50"
            >
              {saving ? t("admin.postEdit.saving") : t("admin.postEdit.archive")}
            </button>
            <button
              type="button"
              onClick={() => router.push("/admin/posts")}
              className="px-4 py-2 text-sm border border-[var(--color-border)] rounded-lg hover:bg-[var(--color-bg-hover)] ml-auto"
            >
              {t("admin.postEdit.cancel")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
