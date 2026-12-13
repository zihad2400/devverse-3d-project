import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { deletePost } from '@/actions/admin';
import { EmptyState } from '@/components/ui';

export default async function AdminPosts() {
  const supabase = await createClient();
  const { data = [] } = await supabase.from('p01_posts').select('id, title, slug, published').order('created_at', { ascending: false });
  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">পোস্ট</h1>
        <Link href="/admin/posts/new" className="btn btn-secondary btn-sm">+ নতুন পোস্ট</Link>
      </div>
      {data.length === 0 ? <EmptyState title="কোনো পোস্ট নেই" /> : (
        <ul className="space-y-3">
          {data.map((p) => (
            <li key={p.id} className="card-glow flex items-center justify-between gap-3 rounded-box p-4">
              <div className="min-w-0">
                <p className="truncate font-semibold">{p.title} <span className={`badge badge-sm ${p.published ? 'badge-success' : 'badge-warning'}`}>{p.published ? 'published' : 'draft'}</span></p>
                <p className="truncate text-sm text-base-content/60">/{p.slug}</p>
              </div>
              <div className="flex shrink-0 gap-2">
                <Link href={`/admin/posts/${p.id}`} className="btn btn-sm btn-outline btn-primary">Edit</Link>
                <form action={deletePost}><input type="hidden" name="id" value={p.id} /><button className="btn btn-sm btn-outline btn-error" type="submit">Delete</button></form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
