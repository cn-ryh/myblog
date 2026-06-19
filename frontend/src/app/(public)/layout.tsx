"use client";

import { useTheme } from "@/contexts/theme";
import BackToTop from "@/components/anime/BackToTop";
import ReadingProgress from "@/components/anime/ReadingProgress";
import ParticleBackground from "@/components/anime/ParticleBackground";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  const { resolveComponent } = useTheme();
  const Header = resolveComponent("header");
  const Footer = resolveComponent("footer");

  return (
    <div className="min-h-screen flex flex-col">
      <ReadingProgress />
      <ParticleBackground />
      <Header />
      <main className="flex-1 relative z-[1]">{children}</main>
      <Footer />
      <BackToTop />
    </div>
  );
}