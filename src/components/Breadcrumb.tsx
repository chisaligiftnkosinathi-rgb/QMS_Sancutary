"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const Breadcrumb = () => {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);

  return (
    <nav className="flex flex-wrap items-center space-x-1 mb-6 bg-gradient-to-r from-blue-50 to-white rounded-xl p-3 shadow-sm">
      <Link
        href="/"
        className="text-blue-900 font-bold hover:text-blue-700 transition"
      >
        🏛 Sanctuary
      </Link>

      {segments.map((segment, index) => {
        const path = "/" + segments.slice(0, index + 1).join("/");
        const isLast = index === segments.length - 1;

        return (
          <span key={path} className="flex items-center text-gray-600">
            <span className="mx-2">/</span>
            {isLast ? (
              <span className="font-semibold text-blue-900">
                {decodeURIComponent(segment.replace(/-/g, " "))}
              </span>
            ) : (
              <Link
                href={path}
                className="hover:text-blue-700 transition"
              >
                {decodeURIComponent(segment.replace(/-/g, " "))}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
};

export default Breadcrumb;
