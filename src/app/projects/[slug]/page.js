import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ErrorState } from '@/components/ui';
import { getProject, projectImageUrl, formatDate } from '@/lib/data';
import { isHttpUrl } from '@/lib/validation';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { data } = await getProject(slug);
  return { title: data?.title || 'প্রজেক্ট', description: data?.summary?.slice(0, 160) };
}

export default async function ProjectDetail({ params }) {
  const { slug } = await params;
  const { data: p, error } = await getProject(slug);
  if (error) return <div className="mx-auto max-w-3xl px-4 py-12"><ErrorState /></div>;
  if (!p) notFound();
  const img = projectImageUrl(p.image_path);
  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <Link href="/projects" className="link link-primary text-sm">← সব প্রজেক্ট</Link>
      <h1 className="mt-4 text-3xl font-bold md:text-4xl">{p.title}</h1>
      <p className="mt-1 text-sm text-base-content/60">{formatDate(p.created_at)}</p>
      <div className="card-glow mt-6 overflow-hidden rounded-box">
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img} alt={`${p.title} এর স্ক্রিনশট`} className="w-full object-cover" />
        ) : (
          <div className="flex aspect-[16/9] items-center justify-center bg-gradient-to-br from-base-300 to-base-200 text-6xl font-black text-primary/40" aria-hidden="true">{'</>'}</div>
        )}
      </div>
      <div className="mt-6 space-y-4 text-lg leading-relaxed text-base-content/90">
        {(p.summary || '').split(/\n{2,}/).filter(Boolean).map((para, i) => <p key={i}>{para}</p>)}
      </div>
      {p.demo_url && isHttpUrl(p.demo_url) && (
        <a href={p.demo_url} target="_blank" rel="noopener noreferrer" className="btn btn-secondary mt-8">Live Demo দেখুন ↗</a>
      )}
    </article>
  );
}
