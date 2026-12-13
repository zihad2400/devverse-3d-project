import { notFound } from 'next/navigation';
import PostForm from '@/components/admin/PostForm';
import { createClient } from '@/lib/supabase/server';

export default async function EditPost({ params }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from('p01_posts').select('*').eq('id', id).maybeSingle();
  if (!data) notFound();
  return (<><h1 className="mb-6 text-2xl font-bold">পোস্ট এডিট</h1><PostForm post={data} /></>);
}
