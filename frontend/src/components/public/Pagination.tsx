"use client";

export default function Pagination({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      return Array.from({ length: totalPages }, (_, i) => i);
    }

    pages.push(0);

    if (page > 2) pages.push("...");

    for (let i = Math.max(1, page - 1); i <= Math.min(totalPages - 2, page + 1); i++) {
      pages.push(i);
    }

    if (page < totalPages - 3) pages.push("...");

    pages.push(totalPages - 1);

    return pages;
  };

  const baseButtonClass = "px-4 py-2 text-sm rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed";

  return (
    <div className="flex justify-center gap-2 mt-8">
      <button
        disabled={page <= 0}
        onClick={() => onChange(page - 1)}
        className={`${baseButtonClass} border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-hover)]`}
      >
        ← 上一页
      </button>

      {getPageNumbers().map((p, i) =>
        p === "..." ? (
          <span key={i} className="px-3 py-2 text-[var(--color-text-secondary)]">...</span>
        ) : (
          <button
            key={i}
            onClick={() => onChange(p as number)}
            className={`${baseButtonClass} ${
              p === page
                ? "bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-secondary,var(--color-primary))] text-white shadow-md"
                : "border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-hover)]"
            }`}
          >
            {(p as number) + 1}
          </button>
        )
      )}

      <button
        disabled={page >= totalPages - 1}
        onClick={() => onChange(page + 1)}
        className={`${baseButtonClass} border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-hover)]`}
      >
        下一页 →
      </button>
    </div>
  );
}
