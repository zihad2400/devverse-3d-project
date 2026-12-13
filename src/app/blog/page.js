import Link from 'next/link';
import { EmptyState, ErrorState, PageTitle } from '@/components/ui';
import { getPosts, formatDate, excerpt } from '@/lib/data';

export const metadata = { title: 'ব্লগ' };

export default async function BlogPage() {
  const { data, error } = await getPosts();
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <PageTitle title="ব্লগ" subtitle="বইয়ের তাক থেকে নেওয়া কিছু লেখা।" />
      {error ? <ErrorState /> : data.length === 0 ? <EmptyState title="এখনো কোনো পোস্ট প্রকাশিত হয়নি" /> : (
        <ul className="space-y-4">
          {data.map((p) => (
            <li key={p.id}>
              <Link href={`/blog/${p.slug}`} className="card-glow block rounded-box p-5">
                <p className="text-xs text-base-content/60">{formatDate(p.created_at)}</p>
                <h2 className="mt-1 text-xl font-semibold">{p.title}</h2>
                <p className="mt-2 text-base-content/70">{excerpt(p.body, 160)}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
