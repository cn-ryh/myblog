"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useI18n } from "@/contexts/i18n";
import PageTransition from "@/components/anime/PageTransition";
import { getArchives } from "@/lib/api/archives";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import type { ArchiveResponse } from "@/types";

const MONTHS_ZH = ["一月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "十一月", "十二月"];
const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTH_COLORS = [
  "bg-pink-100 text-pink-600",
  "bg-purple-100 text-purple-600",
  "bg-teal-100 text-teal-600",
  "bg-yellow-100 text-yellow-600",
  "bg-orange-100 text-orange-600",
  "bg-red-100 text-red-600",
  "bg-blue-100 text-blue-600",
  "bg-indigo-100 text-indigo-600",
  "bg-green-100 text-green-600",
  "bg-cyan-100 text-cyan-600",
  "bg-lime-100 text-lime-600",
  "bg-amber-100 text-amber-600",
];

export default function ArchivesPage() {
  const { t, locale } = useI18n();
  const [archives, setArchives] = useState<ArchiveResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getArchives()
      .then((res) => { if (res.success && res.data) setArchives(res.data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <PageTransition>
      <div className="max-w-[var(--max-width)] mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
          📦 {t("archive.title")}
        </h1>

        {loading ? (
          <LoadingSpinner />
        ) : !archives || archives.years.length === 0 ? (
          <div className="p-8 text-center text-gray-400 border-2 border-dashed border-pink-200 rounded-2xl">
            {t("archive.noData")}
          </div>
        ) : (
          <div className="space-y-8">
            {archives.years.map((year) => (
              <div key={year.year}>
                <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                  🗓️ {year.year}
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                  {year.months.map((month) => (
                    <Link
                      key={month.month}
                      href="/posts"
                      className="group relative overflow-hidden rounded-2xl bg-white border border-pink-100 p-4 hover:border-pink-300 hover:shadow-md transition-all duration-300 hover:-translate-y-1"
                    >
                      <div className="flex flex-col items-center">
                        <span className="text-2xl mb-1">
                          {["❄️", "💕", "🌸", "🌧️", "🌺", "☀️", "🏖️", "🍂", "🍁", "🎃", "🍂", "❄️"][month.month - 1]}
                        </span>
                        <span className="text-sm font-medium text-gray-700">
                          {locale === "zh-CN" ? MONTHS_ZH[month.month - 1] : MONTHS_EN[month.month - 1]}
                        </span>
                        <span className={`mt-2 px-3 py-1 rounded-full text-xs font-bold ${MONTH_COLORS[month.month - 1]}`}>
                          {month.count} {t("archive.posts")}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PageTransition>
  );
}