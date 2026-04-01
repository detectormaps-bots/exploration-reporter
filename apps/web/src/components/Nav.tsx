"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Nav() {
  const pathname = usePathname();

  return (
    <nav className="bg-white border-b border-gray-200">
      <div className="mx-auto max-w-6xl px-4 flex items-center justify-between h-14">
        <Link href="/projects" className="font-semibold text-gray-900 tracking-tight">
          Exploration Reporter
        </Link>
        <div className="flex items-center gap-6 text-sm">
          <Link
            href="/projects"
            className={pathname.startsWith("/projects") ? "text-blue-600 font-medium" : "text-gray-600 hover:text-gray-900"}
          >
            Projects
          </Link>
        </div>
      </div>
    </nav>
  );
}
