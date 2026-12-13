import ProjectCard from '@/components/ProjectCard';
import { EmptyState, ErrorState, PageTitle } from '@/components/ui';
import { getProjects } from '@/lib/data';

export const metadata = { title: 'প্রজেক্ট' };

export default async function ProjectsPage() {
  const { data, error } = await getProjects();
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <PageTitle title="আমার প্রজেক্ট" subtitle="মনিটরে যা যা দেখছিলেন, সব এখানে।" />
      {error ? <ErrorState /> : data.length === 0 ? <EmptyState title="এখনো কোনো প্রজেক্ট নেই" /> : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((p) => <ProjectCard key={p.id} project={p} />)}
        </div>
      )}
    </div>
  );
}
