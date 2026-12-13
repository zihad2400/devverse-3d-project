import 'server-only';
import { createClient } from '@/lib/supabase/server';

export function projectImageUrl(path) {
  if (!path || !process.env.NEXT_PUBLIC_SUPABASE_URL) return null;
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/p01_projects/${encodeURIComponent(path)}`;
}

async function run(fn, fallback) {
  try {
    const { data, error } = await fn(await createClient());
    if (error) return { data: fallback, error: true };
    return { data: data ?? fallback, error: false };
  } catch {
    return { data: fallback, error: true };
  }
}

export const getProjects = (limit) =>
  run((s) => {
    let q = s.from('p01_projects').select('id, title, slug, summary, image_path, demo_url, created_at').order('created_at', { ascending: false });
    if (limit) q = q.limit(limit);
    return q;
  }, []);

export const getProject = (slug) =>
  run((s) => s.from('p01_projects').select('id, title, slug, summary, image_path, demo_url, created_at').eq('slug', slug).maybeSingle(), null);

export const getPosts = (limit) =>
  run((s) => {
    let q = s.from('p01_posts').select('id, title, slug, body, created_at').eq('published', true).order('created_at', { ascending: false });
    if (limit) q = q.limit(limit);
    return q;
  }, []);

export const getPost = (slug) =>
  run((s) => s.from('p01_posts').select('id, title, slug, body, created_at').eq('slug', slug).eq('published', true).maybeSingle(), null);

export function formatDate(iso) {
  try {
    return new Intl.DateTimeFormat('bn-BD', { dateStyle: 'long' }).format(new Date(iso));
  } catch {
    return '';
  }
}

export function excerpt(text, n = 140) {
  const t = (text || '').replace(/\s+/g, ' ').trim();
  return t.length > n ? t.slice(0, n).trimEnd() + '…' : t;
}
