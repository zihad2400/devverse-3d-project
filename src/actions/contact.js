'use server';

import { createHash } from 'node:crypto';
import { createAdminClient } from '@/lib/supabase/admin';
import { getClientIp } from '@/lib/site';
import { validateContact } from '@/lib/validation';

const WINDOW_MINUTES = 10;
const MAX_PER_WINDOW = 3;

export async function submitContact(prev, formData) {
  // honeypot: bots fill the hidden "website" field. Pretend success, store nothing.
  if (String(formData.get('website') || '').trim() !== '') {
    return { ok: true, message: 'ধন্যবাদ! বার্তা পাঠানো হয়েছে।' };
  }

  const v = validateContact({
    name: formData.get('name'),
    email: formData.get('email'),
    body: formData.get('body'),
  });
  if (!v.ok) return { ok: false, errors: v.errors, values: v.values };

  try {
    const admin = createAdminClient();
    const ip = await getClientIp();
    const keyHash = createHash('sha256').update(`${process.env.RATE_LIMIT_SALT || 'p01'}:${ip}`).digest('hex');
    const since = new Date(Date.now() - WINDOW_MINUTES * 60 * 1000).toISOString();

    const { count, error: countErr } = await admin
      .from('p01_rate_limits')
      .select('id', { count: 'exact', head: true })
      .eq('bucket', 'contact')
      .eq('key_hash', keyHash)
      .gte('created_at', since);
    if (countErr) throw countErr;
    if ((count ?? 0) >= MAX_PER_WINDOW) {
      return { ok: false, message: 'অনেকগুলো বার্তা পাঠানো হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।', values: v.values };
    }

    await admin.from('p01_rate_limits').insert({ bucket: 'contact', key_hash: keyHash });
    const { error } = await admin.from('p01_messages').insert(v.values);
    if (error) throw error;
    return { ok: true, message: 'ধন্যবাদ! আপনার বার্তা পাঠানো হয়েছে। শীঘ্রই উত্তর দেওয়া হবে।' };
  } catch {
    return { ok: false, message: 'দুঃখিত, সার্ভারে সমস্যা হয়েছে। একটু পরে আবার চেষ্টা করুন।', values: v.values };
  }
}
