import { getSessionUserFromCookies } from '@/lib/auth';

export default function ClientPortal() {
  const user = getSessionUserFromCookies();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Client Portal</h1>
      <p>Welcome{user ? `, ${user.name}` : ''}. Download reports, view certificates, and leave feedback.</p>
    </div>
  );
}
