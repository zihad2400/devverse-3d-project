import Link from 'next/link';
import { getProfile, getUser } from '@/lib/auth';
import { signOut } from '@/actions/auth';

const links = [
  { href: '/projects', label: 'প্রজেক্ট' },
  { href: '/blog', label: 'ব্লগ' },
  { href: '/contact', label: 'যোগাযোগ' },
];

export default async function Navbar() {
  let user = null;
  let profile = null;
  try {
    user = await getUser();
    profile = user ? await getProfile() : null;
  } catch {}

  return (
    <header className="sticky top-0 z-50 border-b border-primary/20 bg-base-100/85 backdrop-blur">
      <nav className="navbar mx-auto max-w-6xl px-4" aria-label="প্রধান মেনু">
        <div className="navbar-start">
          <details className="dropdown md:hidden">
            <summary className="btn btn-ghost btn-square" aria-label="মেনু খুলুন">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
            </summary>
            <ul className="menu dropdown-content z-10 mt-3 w-56 rounded-box border border-primary/30 bg-base-200 p-2 shadow">
              {links.map((l) => (<li key={l.href}><Link href={l.href}>{l.label}</Link></li>))}
              {profile?.role === 'admin' && <li><Link href="/admin">Admin Panel</Link></li>}
            </ul>
          </details>
          <Link href="/" className="btn btn-ghost text-lg font-bold">
            <span className="text-gold">Dev</span>Verse <span className="text-primary">3D</span>
          </Link>
        </div>
        <div className="navbar-center hidden md:flex">
          <ul className="menu menu-horizontal gap-1">
            {links.map((l) => (<li key={l.href}><Link href={l.href}>{l.label}</Link></li>))}
            {profile?.role === 'admin' && <li><Link href="/admin" className="text-gold">Admin</Link></li>}
          </ul>
        </div>
        <div className="navbar-end gap-2">
          {user ? (
            <>
              <Link href="/dashboard" className="btn btn-sm btn-outline btn-primary">ড্যাশবোর্ড</Link>
              <form action={signOut}><button className="btn btn-sm btn-ghost" type="submit">Sign out</button></form>
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn-sm btn-ghost">Sign in</Link>
              <Link href="/signup" className="btn btn-sm btn-secondary">Sign up</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
