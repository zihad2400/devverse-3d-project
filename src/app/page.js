import Link from 'next/link';
import Hero3D from '@/components/Hero3D';
import ProjectCard from '@/components/ProjectCard';
import { EmptyState, ErrorState } from '@/components/ui';
import { getProjects, getPosts, formatDate, excerpt } from '@/lib/data';

export default async function Home() {
  const [projects, posts] = await Promise.all([getProjects(6), getPosts(3)]);
  const sceneProjects = projects.data.map((p) => ({ slug: p.slug, title: p.title }));
  return (
    <>
      <Hero3D projects={sceneProjects} />
      <div className="mx-auto max-w-6xl px-4">
        <section className="pt-16" aria-labelledby="featured">
          <div className="mb-6 flex items-end justify-between">
            <h2 id="featured" className="text-2xl font-bold md:text-3xl">সাম্প্রতিক প্রজেক্ট</h2>
            <Link href="/projects" className="link link-primary">সব দেখুন →</Link>
          </div>
          {projects.error ? <ErrorState /> : projects.data.length === 0 ? (
            <EmptyState title="এখনো কোনো প্রজেক্ট নেই" hint="Admin panel থেকে প্রথম প্রজেক্ট যোগ করুন।" />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {projects.data.slice(0, 3).map((p) => <ProjectCard key={p.id} project={p} />)}
            </div>
          )}
        </section>

        <section className="pt-16" aria-labelledby="latest-posts">
          <div className="mb-6 flex items-end justify-between">
            <h2 id="latest-posts" className="text-2xl font-bold md:text-3xl">সাম্প্রতিক ব্লগ</h2>
            <Link href="/blog" className="link link-primary">সব পোস্ট →</Link>
          </div>
          {posts.error ? <ErrorState /> : posts.data.length === 0 ? (
            <EmptyState title="এখনো কোনো পোস্ট নেই" />
          ) : (
            <div className="grid gap-5 md:grid-cols-3">
              {posts.data.map((p) => (
                <Link key={p.id} href={`/blog/${p.slug}`} className="card-glow block rounded-box p-5">
                  <p className="text-xs text-base-content/60">{formatDate(p.created_at)}</p>
                  <h3 className="mt-1 text-lg font-semibold">{p.title}</h3>
                  <p className="mt-2 text-sm text-base-content/70">{excerpt(p.body, 100)}</p>
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="card-glow mt-16 rounded-box p-8 text-center">
          <h2 className="text-2xl font-bold">একসাথে কাজ করতে চান?</h2>
          <p className="mt-2 text-base-content/70">ডেস্কের ফোনটি তুলুন, অথবা সরাসরি বার্তা পাঠান।</p>
          <Link href="/contact" className="btn btn-secondary mt-5">যোগাযোগ করুন</Link>
        </section>
      </div>
    </>
  );
}
