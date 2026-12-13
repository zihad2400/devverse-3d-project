import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { ensureProfile } from '@/lib/auth';
import { safeNext } from '@/lib/validation';

// Email-confirmation / OAuth return URL. Add  <SITE_URL>/auth/callback  to Supabase Redirect URLs.
export async function GET(request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = safeNext(searchParams.get('next'));
  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error && data?.user) {
      try {
        await ensureProfile(data.user);
      } catch {}
      const base = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || origin;
      return NextResponse.redirect(`${base}${next}`);
    }
  }
  return NextResponse.redirect(`${origin}/login?error=auth`);
}
