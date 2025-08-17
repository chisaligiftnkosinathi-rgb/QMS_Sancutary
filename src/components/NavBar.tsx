"use client"

import Link from "next/link"

export default function NavBar() {
  return (
    <nav className="fixed top-0 left-0 w-full bg-white shadow-md p-4 flex justify-center space-x-6 rounded-b-2xl z-50">
      <Link href="/" className="hover:text-blue-600">🏛 Sanctuary</Link>
      <Link href="/scroll-room" className="hover:text-blue-600">📜 Scroll Room</Link>
      <Link href="/login" className="hover:text-blue-600">🔑 Login</Link>
      <Link href="/resources" className="hover:text-blue-600">📖 Treasury</Link>
    </nav>
  )
}
