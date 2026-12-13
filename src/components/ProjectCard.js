import Link from 'next/link';
import { projectImageUrl, excerpt } from '@/lib/data';

export default function ProjectCard({ project }) {
  const img = projectImageUrl(project.image_path);
  return (
    <Link href={`/projects/${project.slug}`} className="card-glow group block overflow-hidden rounded-box transition-transform hover:-translate-y-1">
      <div className="aspect-[16/10] w-full bg-gradient-to-br from-base-300 to-base-200">
        {img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img} alt={`${project.title} এর স্ক্রিনশট`} loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-5xl font-black text-primary/40" aria-hidden="true">{'</>'}</div>
        )}
      </div>
      <div className="p-5">
        <h3 className="text-lg font-semibold group-hover:text-gold">{project.title}</h3>
        <p className="mt-2 text-sm text-base-content/70">{excerpt(project.summary, 110)}</p>
      </div>
    </Link>
  );
}
