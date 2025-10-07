// src/app/admin/layout.tsx
import Link from "next/link";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50 flex">
      <aside className="w-60 bg-gray-800 text-white p-4 space-y-4">
        <h2 className="text-xl font-bold mb-6">Admin Panel</h2>
        <nav className="space-y-3">
          <Link href="/admin/posts" className="block hover:bg-gray-700 p-2 rounded">
            Manage Posts
          </Link>
          <Link href="/admin/faculties" className="block hover:bg-gray-700 p-2 rounded">
            Manage Faculties
          </Link>
        </nav>
      </aside>

      <main className="flex-1 p-8">{children}</main>
    </div>
  );
}
