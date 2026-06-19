import Link from "next/link";
import type { PostSummary } from "@/types";

export default function MagazinePostCard({ post }: { post: PostSummary }) {
  return (
    <article className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 transition-shadow hover:shadow-md group">
      <div className="md:flex">
        {post.coverImage && (
          <div className="md:w-48 h-48 md:h-auto flex-shrink-0 overflow-hidden">
            <img
              src={post.coverImage}
              alt={post.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </div>
        )}
        <div className="p-5 flex flex-col justify-between flex-1">
          <div>
            <div className="flex items-center gap-2 mb-2">
              {post.category && (
                <Link
                  href={`/categories/${post.category.slug}`}
                  className="text-xs font-semibold uppercase tracking-wider text-purple-600"
                >
                  {post.category.name}
                </Link>
              )}
              {post.publishedAt && (
                <span className="text-xs text-gray-400">
                  {new Date(post.publishedAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              )}
            </div>
            <h2 className="text-lg font-bold text-gray-900 mb-2 group-hover:text-purple-600 transition-colors">
              <Link href={`/posts/${post.slug}`}>{post.title}</Link>
            </h2>
            {post.summary && <p className="text-sm text-gray-500 line-clamp-2">{post.summary}</p>}
          </div>
          <div className="flex gap-1 mt-3">
            {post.tags?.slice(0, 3).map((tag) => (
              <Link
                key={tag.id}
                href={`/tags/${tag.slug}`}
                className="text-xs px-2 py-0.5 rounded-full bg-purple-50 text-purple-600 hover:bg-purple-100"
              >
                {tag.name}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
