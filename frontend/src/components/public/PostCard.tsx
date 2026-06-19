import Link from "next/link";
import type { PostSummary } from "@/types";

export default function PostCard({ post }: { post: PostSummary }) {
  return (
    <article className="bg-[var(--color-bg-card)] border border-[var(--color-border)] rounded-lg p-6 mb-4 transition-shadow hover:shadow-[var(--shadow)]">
      <h2 className="text-xl font-semibold mb-2">
        <Link href={`/posts/${post.slug}`} className="text-[var(--color-text)] hover:text-[var(--color-primary)]">
          {post.title}
        </Link>
      </h2>

      <div className="text-sm text-[var(--color-text-secondary)] mb-3 flex gap-3 flex-wrap">
        {post.publishedAt && <span>{new Date(post.publishedAt).toLocaleDateString()}</span>}
        {post.category && (
          <span>
            in{" "}
            <Link href={`/categories/${post.category.slug}`} className="text-[var(--color-primary)]">
              {post.category.name}
            </Link>
          </span>
        )}
        {post.tags?.length > 0 && (
          <span className="flex gap-1">
            {post.tags.map((tag) => (
              <Link
                key={tag.id}
                href={`/tags/${tag.slug}`}
                className="inline-block px-2 py-0.5 text-xs rounded-full bg-blue-50 text-blue-600"
              >
                {tag.name}
              </Link>
            ))}
          </span>
        )}
      </div>

      {post.summary && <p className="text-[var(--color-text-secondary)] leading-relaxed">{post.summary}</p>}
    </article>
  );
}
