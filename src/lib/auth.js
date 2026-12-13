import 'server-only';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { parseAdminEmails } from '@/lib/validation';

// Verified user (getUser() asks the Auth server, it does not trust the cookie blindly).
export const getUser = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return data?.user ?? null;
});

// Creates the p01_profiles row on first sign-in. Role is decided HERE, on the server:
// admin only if the email is listed in ADMIN_EMAILS *and* the email is verified.
export async function ensureProfile(user, displayNameHint) {
  const admin = createAdminClient();
  const email = (user.email || '').toLowerCase();
  const isAdmin = !!user.email_confirmed_at && parseAdminEmails(process.env.ADMIN_EMAILS).includes(email);

  const { data: existing } = await admin.from('p01_profiles').select('id, role, display_name').eq('id', user.id).maybeSingle();
  if (!existing) {
    const display_name = (displayNameHint || user.user_metadata?.display_name || email.split('@')[0] || '').toString().slice(0, 80);
    const { data, error } = await admin
      .from('p01_profiles')
      .upsert({ id: user.id, display_name, role: isAdmin ? 'admin' : 'user' }, { onConflict: 'id' })
      .select('id, role, display_name')
      .single();
    if (error) throw error;
    return data;
  }
  if (isAdmin && existing.role !== 'admin') {
    const { data, error } = await admin.from('p01_profiles').update({ role: 'admin' }).eq('id', user.id).select('id, role, display_name').single();
    if (error) throw error;
    return data;
  }
  return existing;
}

export const getProfile = cache(async () => {
  const user = await getUser();
  if (!user) return null;
  try {
    return await ensureProfile(user);
  } catch {
    return null;
  }
});

export async function requireUser(next = '/dashboard') {
  const user = await getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  const profile = await getProfile();
  return { user, profile };
}

export async function requireAdmin(next = '/admin') {
  const { user, profile } = await requireUser(next);
  if (profile?.role !== 'admin') redirect('/dashboard?error=forbidden');
  return { user, profile };
}
