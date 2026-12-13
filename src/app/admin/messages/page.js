import { createClient } from '@/lib/supabase/server';
import { deleteMessage } from '@/actions/admin';
import { EmptyState } from '@/components/ui';
import { formatDate } from '@/lib/data';

export default async function AdminMessages() {
  const supabase = await createClient();
  const { data = [] } = await supabase.from('p01_messages').select('*').order('created_at', { ascending: false });
  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">যোগাযোগের বার্তা</h1>
      {data.length === 0 ? <EmptyState title="এখনো কোনো বার্তা আসেনি" /> : (
        <ul className="space-y-3">
          {data.map((m) => (
            <li key={m.id} className="card-glow rounded-box p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold">{m.name} <a className="link link-primary text-sm font-normal" href={`mailto:${encodeURIComponent(m.email)}`}>{m.email}</a></p>
                  <p className="text-xs text-base-content/60">{formatDate(m.created_at)}</p>
                </div>
                <form action={deleteMessage}><input type="hidden" name="id" value={m.id} /><button className="btn btn-xs btn-outline btn-error" type="submit">Delete</button></form>
              </div>
              <p className="mt-3 whitespace-pre-line break-words">{m.body}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
