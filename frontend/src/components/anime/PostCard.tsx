"use client";

import Link from "next/link";
import Image from "next/image";
import type { PostSummary } from "@/types";

export default function AnimePostCard({ post }: { post: PostSummary }) {
  const tagColors = ["bg-pink-100 text-pink-600", "bg-purple-100 text-purple-600", "bg-teal-100 text-teal-600", "bg-yellow-100 text-yellow-600"];

  return (
    <article className="bg-white rounded-2xl border border-pink-100 overflow-hidden mb-4 transition-all hover:shadow-lg hover:-translate-y-1 duration-300 group">
      {/* Cover Image */}
      {post.coverImage && (
        <div className="relative h-48 overflow-hidden">
          <Image
            src={post.coverImage}
            alt={post.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-60" />
          <div className="absolute bottom-3 left-3 right-3">
            {post.publishedAt && (
              <span className="inline-block px-2 py-1 text-xs text-white bg-pink-500/80 backdrop-blur-sm rounded-lg">
                📅 {new Date(post.publishedAt).toLocaleDateString("zh-CN")}
              </span>
            )}
          </div>
        </div>
      )}

      <div className="p-5">
        <div className="flex items-start gap-4">
          {/* Avatar / Icon */}
          <div className="hidden sm:flex w-12 h-12 rounded-full bg-gradient-to-br from-pink-300 to-purple-400 items-center justify-center text-white text-lg font-bold flex-shrink-0 shadow-md">
            {post.title.charAt(0)}
          </div>

          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-bold text-gray-800 mb-2 leading-relaxed">
              <Link href={`/posts/${post.slug}`} className="hover:text-pink-500 transition-colors">
                {post.title}
              </Link>
            </h2>

            <div className="flex flex-wrap items-center gap-2 text-xs text-gray-400 mb-2.5">
              {post.category && (
                <Link href={`/categories/${post.category.slug}`} className="flex items-center gap-1 hover:text-pink-500 transition-colors">
                  📂 {post.category.name}
                </Link>
              )}
            </div>

            {post.summary && (
              <p className="text-sm text-gray-500 leading-relaxed line-clamp-2 mb-3">
                {post.summary}
              </p>
            )}

            {post.tags && post.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {post.tags.map((tag, i) => (
                  <Link
                    key={tag.id}
                    href={`/tags/${tag.slug}`}
                    className={`inline-block px-2.5 py-0.5 text-xs rounded-full font-medium ${tagColors[i % tagColors.length]} hover:opacity-80 transition-opacity`}
                  >
                    # {tag.name}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}