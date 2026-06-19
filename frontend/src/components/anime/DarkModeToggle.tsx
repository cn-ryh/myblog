"use client";

import { useTheme } from "@/contexts/theme";

export default function DarkModeToggle() {
  const { themeMode, setThemeMode } = useTheme();
  const isDark = themeMode === "dark";

  const toggle = () => setThemeMode(isDark ? "light" : "dark");

  return (
    <button
      onClick={toggle}
      className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-300 to-purple-400 text-white flex items-center justify-center text-lg shadow-md hover:scale-110 transition-transform duration-200"
      title={isDark ? "切换到浅色模式" : "切换到深色模式"}
    >
      {isDark ? "☀️" : "🌙"}
    </button>
  );
}
