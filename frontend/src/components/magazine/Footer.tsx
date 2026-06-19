import Link from "next/link";

export default function MagazineFooter() {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-[var(--max-width)] mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-white font-bold text-lg mb-3">Blog</h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              A personal blog platform built with Next.js and Spring Boot.
            </p>
          </div>
          <div>
            <h4 className="text-white font-semibold text-sm mb-3 uppercase tracking-wider">Navigation</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/" className="hover:text-white transition-colors">Home</Link></li>
              <li><Link href="/posts" className="hover:text-white transition-colors">Posts</Link></li>
              <li><Link href="/archives" className="hover:text-white transition-colors">Archives</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold text-sm mb-3 uppercase tracking-wider">Categories</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/categories" className="hover:text-white transition-colors">Browse All</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold text-sm mb-3 uppercase tracking-wider">Admin</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/admin/login" className="hover:text-white transition-colors">Login</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-gray-700 text-center text-sm text-gray-500">
          &copy; {new Date().getFullYear()} Personal Blog. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
