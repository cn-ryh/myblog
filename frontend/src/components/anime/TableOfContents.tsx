"use client";

import { useEffect, useState } from "react";

interface Heading {
  id: string;
  text: string;
  level: number;
}

export default function TableOfContents({ content }: { content: string }) {
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [activeId, setActiveId] = useState("");

  useEffect(() => {
    // Extract headings from markdown content
    const headingRegex = /^(#{1,3})\s+(.+)$/gm;
    const foundHeadings: Heading[] = [];
    let match;

    while ((match = headingRegex.exec(content)) !== null) {
      const level = match[1].length;
      const text = match[2];
      const id = text
        .toLowerCase()
        .replace(/[^a-z0-9一-龥]/g, "-")
        .replace(/-+/g, "-")
        .replace(/^-|-$/g, "");

      foundHeadings.push({ id, text, level });
    }

    setHeadings(foundHeadings);
  }, [content]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: "-20% 0% -80% 0%" }
    );

    headings.forEach((heading) => {
      const element = document.getElementById(heading.id);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, [headings]);

  const scrollToHeading = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  if (headings.length === 0) return null;

  return (
    <div className="sticky top-4 bg-white rounded-2xl border border-pink-100 p-5 shadow-sm">
      <h3 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
        📑 目录
      </h3>
      <nav className="space-y-1">
        {headings.map((heading) => (
          <button
            key={heading.id}
            onClick={() => scrollToHeading(heading.id)}
            className={`block w-full text-left px-3 py-1.5 rounded-lg text-sm transition-all duration-200 ${
              activeId === heading.id
                ? "bg-pink-100 text-pink-600 font-medium"
                : "text-gray-600 hover:bg-pink-50 hover:text-pink-500"
            } ${heading.level > 1 ? "pl-6" : ""}`}
          >
            {heading.text}
          </button>
        ))}
      </nav>
    </div>
  );
}