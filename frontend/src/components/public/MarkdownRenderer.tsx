"use client";

import { useMemo } from "react";
import { marked } from "marked";

export default function MarkdownRenderer({ content }: { content: string }) {
  const html = useMemo(() => {
    return marked(content, { async: false }) as string;
  }, [content]);

  return <div className="markdown-content" dangerouslySetInnerHTML={{ __html: html }} />;
}
