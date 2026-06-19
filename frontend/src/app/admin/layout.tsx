"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/contexts/auth";
import AdminSidebar from "@/components/admin/Sidebar";
import AdminHeader from "@/components/admin/AdminHeader";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  const isLoginPage = pathname === "/admin/login";

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    // Skip redirect on the login page itself
    if (isLoginPage) return;
    // Also check localStorage directly in case React state hasn't caught up
    const hasToken = !!localStorage.getItem("auth_token");
    if (mounted && !loading && !isAuthenticated && !hasToken) {
      router.replace("/admin/login");
    }
  }, [mounted, loading, isAuthenticated, router, isLoginPage]);

  // Loading spinner for first load
  if (!mounted || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center admin-bg-main">
        <div className="animate-spin h-8 w-8 border-2 border-[var(--color-primary)] border-t-transparent rounded-full" />
      </div>
    );
  }

  // Login page - render without sidebar/header
  if (isLoginPage) {
    return <>{children}</>;
  }

  // Not authenticated
  if (!isAuthenticated) {
    const hasToken = typeof window !== "undefined" && !!localStorage.getItem("auth_token");
    if (!hasToken) {
      return <div className="min-h-screen admin-bg-main" />;
    }
    // Has token but auth state not synced yet - wait
    return (
      <div className="min-h-screen flex items-center justify-center admin-bg-main">
        <div className="animate-spin h-8 w-8 border-2 border-[var(--color-primary)] border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen admin-bg-main">
      <AdminSidebar />
      <div className="flex-1 ml-60 flex flex-col">
        <AdminHeader />
        <main className="flex-1 p-6 admin-bg-main">{children}</main>
      </div>
    </div>
  );
}
