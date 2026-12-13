'use server';

import { randomUUID } from 'node:crypto';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { validateProject, validatePost, isImagePath } from '@/lib/validation';

const MAX_IMAGE = 2 * 1024 * 1024;
const IMAGE_TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif' };

function revalidateAll() {
  revalidatePath('/', 'layout');
}

function dbError(error) {
  if (error?.code === '23505') return 'এই slug আগে থেকেই ব্যবহৃত হচ্ছে।';
  return 'ডেটাবেজে সেভ করা যায়নি। আবার চেষ্টা করুন।';
}

// ---------- projects ----------
export async function saveProject(prev, formData) {
  await requireAdmin('/admin/projects'); // role checked on the server, again enforced by RLS
  const v = validateProject(Object.fromEntries(formData));
  if (!v.ok) return { ok: false, errors: v.errors };

  const id = String(formData.get('id') || '');
  const supabase = await createClient();
  const row = { ...v.values };

  const file = formData.get('image');
  if (file && typeof file === 'object' && file.size > 0) {
    const ext = IMAGE_TYPES[file.type];
    if (!ext) return { ok: false, errors: { image: 'শুধু JPG, PNG, WebP বা AVIF ছবি দেওয়া যাবে।' } };
    if (file.size > MAX_IMAGE) return { ok: false, errors: { image: 'ছবি সর্বোচ্চ ২MB হতে পারবে।' } };
    const path = `${randomUUID()}.${ext}`;
    const { error: upErr } = await supabase.storage.from('p01_projects').upload(path, file, { contentType: file.type, upsert: false });
    if (upErr) return { ok: false, message: 'ছবি আপলোড ব্যর্থ হয়েছে।' };
    row.image_path = path;
  } else {
    const existingPath = String(formData.get('existing_image_path') || '');
    if (existingPath && isImagePath(existingPath)) row.image_path = existingPath;
  }

  const { error } = id
    ? await supabase.from('p01_projects').update(row).eq('id', id)
    : await supabase.from('p01_projects').insert(row);
  if (error) return { ok: false, message: dbError(error) };

  revalidateAll();
  redirect('/admin/projects');
}

export async function deleteProject(formData) {
  await requireAdmin('/admin/projects');
  const id = String(formData.get('id') || '');
  const supabase = await createClient();
  const { data: p } = await supabase.from('p01_projects').select('image_path').eq('id', id).maybeSingle();
  await supabase.from('p01_projects').delete().eq('id', id);
  if (p?.image_path && isImagePath(p.image_path)) await supabase.storage.from('p01_projects').remove([p.image_path]);
  revalidateAll();
  redirect('/admin/projects');
}

// ---------- posts ----------
export async function savePost(prev, formData) {
  await requireAdmin('/admin/posts');
  const v = validatePost(Object.fromEntries(formData));
  if (!v.ok) return { ok: false, errors: v.errors };
  const id = String(formData.get('id') || '');
  const supabase = await createClient();
  const { error } = id
    ? await supabase.from('p01_posts').update(v.values).eq('id', id)
    : await supabase.from('p01_posts').insert(v.values);
  if (error) return { ok: false, message: dbError(error) };
  revalidateAll();
  redirect('/admin/posts');
}

export async function deletePost(formData) {
  await requireAdmin('/admin/posts');
  const supabase = await createClient();
  await supabase.from('p01_posts').delete().eq('id', String(formData.get('id') || ''));
  revalidateAll();
  redirect('/admin/posts');
}

// ---------- messages ----------
export async function deleteMessage(formData) {
  await requireAdmin('/admin/messages');
  const supabase = await createClient();
  await supabase.from('p01_messages').delete().eq('id', String(formData.get('id') || ''));
  revalidatePath('/admin/messages');
}
