import Link from 'next/link';
import { requireAdmin } from '@/lib/auth';

export const metadata = { title: 'Admin', robots: { index: false } };

export default async function AdminLayout({ children }) {
  await requireAdmin('/admin');
  const tabs = [
    { href: '/admin', label: 'ওভারভিউ' },
    { href: '/admin/projects', label: 'প্রজেক্ট' },
    { href: '/admin/posts', label: 'পোস্ট' },
    { href: '/admin/messages', label: 'বার্তা' },
  ];
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <nav aria-label="Admin মেনু" className="tabs tabs-border mb-8">
        {tabs.map((t) => <Link key={t.href} href={t.href} className="tab">{t.label}</Link>)}
      </nav>
      {children}
    </div>
  );
}
