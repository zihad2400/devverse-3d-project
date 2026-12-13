import { notFound } from 'next/navigation';
import ProjectForm from '@/components/admin/ProjectForm';
import { createClient } from '@/lib/supabase/server';

export default async function EditProject({ params }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from('p01_projects').select('*').eq('id', id).maybeSingle();
  if (!data) notFound();
  return (<><h1 className="mb-6 text-2xl font-bold">প্রজেক্ট এডিট</h1><ProjectForm project={data} /></>);
}
