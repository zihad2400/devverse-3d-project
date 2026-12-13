import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';

export default async function AdminHome() {
  const supabase = await createClient();
  const count = async (t) => (await supabase.from(t).select('id', { count: 'exact', head: true })).count ?? 0;
  const [projects, posts, messages] = await Promise.all([count('p01_projects'), count('p01_posts'), count('p01_messages')]);
  const cards = [
    { label: 'প্রজেক্ট', n: projects, href: '/admin/projects' },
    { label: 'পোস্ট', n: posts, href: '/admin/posts' },
    { label: 'বার্তা', n: messages, href: '/admin/messages' },
  ];
  return (
    <>
      <h1 className="mb-6 text-3xl font-bold">Admin Panel</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        {cards.map((c) => (
          <Link key={c.href} href={c.href} className="card-glow rounded-box p-6">
            <p className="text-4xl font-black text-gold">{c.n}</p>
            <p className="mt-1 text-base-content/70">{c.label}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
