import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { deleteProject } from '@/actions/admin';
import { EmptyState } from '@/components/ui';

export default async function AdminProjects() {
  const supabase = await createClient();
  const { data = [] } = await supabase.from('p01_projects').select('id, title, slug').order('created_at', { ascending: false });
  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">প্রজেক্ট</h1>
        <Link href="/admin/projects/new" className="btn btn-secondary btn-sm">+ নতুন প্রজেক্ট</Link>
      </div>
      {data.length === 0 ? <EmptyState title="কোনো প্রজেক্ট নেই" /> : (
        <ul className="space-y-3">
          {data.map((p) => (
            <li key={p.id} className="card-glow flex items-center justify-between gap-3 rounded-box p-4">
              <div className="min-w-0"><p className="truncate font-semibold">{p.title}</p><p className="truncate text-sm text-base-content/60">/{p.slug}</p></div>
              <div className="flex shrink-0 gap-2">
                <Link href={`/admin/projects/${p.id}`} className="btn btn-sm btn-outline btn-primary">Edit</Link>
                <form action={deleteProject}><input type="hidden" name="id" value={p.id} /><button className="btn btn-sm btn-outline btn-error" type="submit">Delete</button></form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
