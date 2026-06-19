import Link from "next/link";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--color-bg)]">
      <h1 className="text-6xl font-extrabold text-[var(--color-primary)] mb-2">404</h1>
      <p className="text-xl text-[var(--color-text-secondary)] mb-6">Page not found</p>
      <Link href="/" className="px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm hover:bg-[var(--color-primary-dark)]">
        Go Home
      </Link>
    </div>
  );
}
