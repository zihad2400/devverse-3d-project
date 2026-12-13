// Pure helpers (no imports) so they can be unit tested with `node --test`.

const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

export function clean(value, { multiline = false } = {}) {
  let s = typeof value === 'string' ? value : '';
  s = s.replace(/\r\n/g, '\n').replace(CONTROL_CHARS, '');
  if (!multiline) s = s.replace(/\n/g, ' ');
  return s.trim();
}

const EMAIL_RE = /^[^\s@<>()\[\],;:"\\]+@[^\s@<>()\[\],;:"\\]+\.[^\s@<>()\[\],;:"\\]{2,}$/;
export function isEmail(s) {
  return typeof s === 'string' && s.length <= 254 && EMAIL_RE.test(s);
}

const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
export function isSlug(s) {
  return typeof s === 'string' && s.length > 0 && s.length <= 80 && SLUG_RE.test(s);
}

export function slugify(s) {
  return clean(s)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function isHttpUrl(s) {
  try {
    const u = new URL(s);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

const IMAGE_PATH_RE = /^[A-Za-z0-9][A-Za-z0-9_\-]{0,100}\.(jpg|jpeg|png|webp|avif)$/;
export function isImagePath(s) {
  return typeof s === 'string' && IMAGE_PATH_RE.test(s);
}

export function validateContact(input) {
  const name = clean(input?.name);
  const email = clean(input?.email).toLowerCase();
  const body = clean(input?.body, { multiline: true });
  const errors = {};
  if (name.length < 2 || name.length > 80) errors.name = 'নাম ২ থেকে ৮০ অক্ষরের মধ্যে হতে হবে।';
  if (!isEmail(email)) errors.email = 'সঠিক ইমেইল ঠিকানা দিন।';
  if (body.length < 10 || body.length > 2000) errors.body = 'বার্তা ১০ থেকে ২০০০ অক্ষরের মধ্যে হতে হবে।';
  return { ok: Object.keys(errors).length === 0, errors, values: { name, email, body } };
}

export function validateProject(input) {
  const title = clean(input?.title);
  let slug = clean(input?.slug).toLowerCase();
  if (!slug) slug = slugify(title);
  const summary = clean(input?.summary, { multiline: true });
  const demo = clean(input?.demo_url);
  const errors = {};
  if (title.length < 2 || title.length > 120) errors.title = 'Title ২–১২০ অক্ষর হতে হবে।';
  if (!isSlug(slug)) errors.slug = 'Slug শুধু ছোট হাতের ইংরেজি অক্ষর, সংখ্যা ও হাইফেন (যেমন my-project)।';
  if (summary.length > 2000) errors.summary = 'Summary সর্বোচ্চ ২০০০ অক্ষর।';
  if (demo && (demo.length > 500 || !isHttpUrl(demo))) errors.demo_url = 'Demo URL অবশ্যই http:// বা https:// দিয়ে শুরু হতে হবে।';
  return { ok: Object.keys(errors).length === 0, errors, values: { title, slug, summary, demo_url: demo || null } };
}

export function validatePost(input) {
  const title = clean(input?.title);
  let slug = clean(input?.slug).toLowerCase();
  if (!slug) slug = slugify(title);
  const body = clean(input?.body, { multiline: true });
  const published = input?.published === true || input?.published === 'on' || input?.published === 'true';
  const errors = {};
  if (title.length < 2 || title.length > 160) errors.title = 'Title ২–১৬০ অক্ষর হতে হবে।';
  if (!isSlug(slug)) errors.slug = 'Slug শুধু ছোট হাতের ইংরেজি অক্ষর, সংখ্যা ও হাইফেন।';
  if (body.length > 50000) errors.body = 'Body খুব বড়।';
  return { ok: Object.keys(errors).length === 0, errors, values: { title, slug, body, published } };
}

export function validateAuth(input, { signup = false } = {}) {
  const email = clean(input?.email).toLowerCase();
  const password = typeof input?.password === 'string' ? input.password : '';
  const displayName = clean(input?.display_name);
  const errors = {};
  if (!isEmail(email)) errors.email = 'সঠিক ইমেইল ঠিকানা দিন।';
  if (password.length < 8 || password.length > 72) errors.password = 'Password ৮ থেকে ৭২ অক্ষরের হতে হবে।';
  if (signup && (displayName.length < 2 || displayName.length > 80)) errors.display_name = 'নাম ২–৮০ অক্ষরের হতে হবে।';
  return { ok: Object.keys(errors).length === 0, errors, values: { email, password, display_name: displayName } };
}

// Only allow same-site relative redirects (prevents open redirect).
export function safeNext(next, fallback = '/dashboard') {
  if (typeof next !== 'string') return fallback;
  if (!next.startsWith('/') || next.startsWith('//') || next.includes('\\')) return fallback;
  return next;
}

export function parseAdminEmails(raw) {
  return (raw || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}
