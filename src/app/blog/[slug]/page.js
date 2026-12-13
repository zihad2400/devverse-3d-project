import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ErrorState } from '@/components/ui';
import { getPost, formatDate, excerpt } from '@/lib/data';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { data } = await getPost(slug);
  return { title: data?.title || 'ব্লগ', description: data ? excerpt(data.body, 160) : undefined };
}

export default async function PostPage({ params }) {
  const { slug } = await params;
  const { data: post, error } = await getPost(slug);
  if (error) return <div className="mx-auto max-w-3xl px-4 py-12"><ErrorState /></div>;
  if (!post) notFound();
  // body is plain text: rendered as escaped text paragraphs (no HTML injection possible)
  const paragraphs = post.body.split(/\n{2,}/).filter(Boolean);
  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <Link href="/blog" className="link link-primary text-sm">← সব পোস্ট</Link>
      <h1 className="mt-4 text-3xl font-bold md:text-4xl">{post.title}</h1>
      <p className="mt-1 text-sm text-base-content/60">{formatDate(post.created_at)}</p>
      <div className="mt-8 space-y-5 text-lg leading-relaxed">
        {paragraphs.map((para, i) => <p key={i} className="whitespace-pre-line">{para}</p>)}
      </div>
    </article>
  );
}
