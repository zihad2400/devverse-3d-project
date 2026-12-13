'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { ensureProfile } from '@/lib/auth';
import { getOrigin } from '@/lib/site';
import { validateAuth, safeNext } from '@/lib/validation';

export async function signUp(prev, formData) {
  const v = validateAuth(Object.fromEntries(formData), { signup: true });
  if (!v.ok) return { ok: false, errors: v.errors };
  const next = safeNext(formData.get('next'));
  const supabase = await createClient();
  const origin = await getOrigin();
  const { data, error } = await supabase.auth.signUp({
    email: v.values.email,
    password: v.values.password,
    options: {
      data: { display_name: v.values.display_name },
      emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}`,
    },
  });
  if (error) return { ok: false, message: 'রেজিস্ট্রেশন করা যায়নি: ' + error.message };
  if (data.session && data.user) {
    // email confirmation is OFF in Supabase: user is already signed in
    await ensureProfile(data.user, v.values.display_name);
    redirect(next);
  }
  return { ok: true, message: 'আপনার ইমেইলে একটি confirmation link পাঠানো হয়েছে। লিংকে ক্লিক করে অ্যাকাউন্ট চালু করুন।' };
}

export async function signIn(prev, formData) {
  const v = validateAuth(Object.fromEntries(formData));
  if (!v.ok) return { ok: false, errors: v.errors };
  const next = safeNext(formData.get('next'));
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email: v.values.email, password: v.values.password });
  if (error || !data.user) return { ok: false, message: 'ইমেইল বা password ভুল, অথবা ইমেইল এখনো confirm করা হয়নি।' };
  await ensureProfile(data.user);
  redirect(next);
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/');
}

export async function updateDisplayName(prev, formData) {
  const name = String(formData.get('display_name') || '').replace(/[\u0000-\u001F\u007F]/g, '').trim();
  if (name.length < 2 || name.length > 80) return { ok: false, message: 'নাম ২–৮০ অক্ষরের হতে হবে।' };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const { error } = await supabase.from('p01_profiles').update({ display_name: name }).eq('id', user.id);
  if (error) return { ok: false, message: 'সেভ করা যায়নি।' };
  return { ok: true, message: 'নাম আপডেট হয়েছে।' };
}
