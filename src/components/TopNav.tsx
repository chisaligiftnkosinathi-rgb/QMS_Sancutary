'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';

type Me = { name: string; role: 'admin'|'manager'|'staff'|'client' } | null;

export default function TopNav() {
  const [me, setMe] = useState<Me>(null);

  useEffect(() => {
    fetch('/api/auth/me')
      .then(async r => r.ok ? (await r.json()).user : null)
      .then(setMe)
      .catch(() => setMe(null));
  }, []);

  return (
    <header className="border-b">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center gap-4">
        <Link href="/" className="font-semibold">Melos Prime Sanctuary</Link>
        <nav className="ml-auto flex items-center gap-4">
          <Link href="/mantle" className="hover:underline">Mantle</Link>
          <Link href="/fire" className="hover:underline">Fire</Link>
          <Link href="/resources" className="hover:underline">Resources</Link>

          {(me?.role === 'admin' || me?.role === 'manager' || me?.role === 'staff') && (
            <Link href="/qms" className="hover:underline">QMS</Link>
          )}
          {me?.role === 'client' && (
            <Link href="/client" className="hover:underline">Client Portal</Link>
          )}

          {!me ? (
            <Link href="/login" className="hover:underline">Login</Link>
          ) : (
            <form action="/api/auth/logout" method="post">
              <Button type="submit" variant="ghost" className="px-2">
                Logout ({me.role})
              </Button>
            </form>
          )}
        </nav>
      </div>
    </header>
  );
}
