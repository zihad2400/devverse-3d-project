import Link from 'next/link';
import NameForm from '@/components/NameForm';
import { requireUser } from '@/lib/auth';

export const metadata = { title: 'ড্যাশবোর্ড' };

export default async function Dashboard({ searchParams }) {
  const { user, profile } = await requireUser('/dashboard');
  const sp = await searchParams;
  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-3xl font-bold">স্বাগতম, {profile?.display_name || user.email}</h1>
      {sp?.error === 'forbidden' && <p role="alert" className="mt-4 text-error">এই পেজ দেখার অনুমতি আপনার নেই।</p>}
      <div className="card-glow mt-6 space-y-5 rounded-box p-6">
        <dl className="grid gap-3 sm:grid-cols-2">
          <div><dt className="text-sm text-base-content/60">ইমেইল</dt><dd className="font-medium break-all">{user.email}</dd></div>
          <div><dt className="text-sm text-base-content/60">Role</dt><dd><span className={`badge ${profile?.role === 'admin' ? 'badge-secondary' : 'badge-primary badge-outline'}`}>{profile?.role ?? 'user'}</span></dd></div>
        </dl>
        <NameForm initial={profile?.display_name || ''} />
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/projects" className="btn btn-outline btn-primary">প্রজেক্ট দেখুন</Link>
        <Link href="/blog" className="btn btn-outline btn-primary">ব্লগ পড়ুন</Link>
        {profile?.role === 'admin' && <Link href="/admin" className="btn btn-secondary">Admin Panel</Link>}
      </div>
    </div>
  );
}
