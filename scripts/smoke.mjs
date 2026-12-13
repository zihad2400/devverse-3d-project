// Usage: node scripts/smoke.mjs https://your-app.vercel.app
const base = (process.argv[2] || process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/$/, '');
if (!base) { console.error('Usage: node scripts/smoke.mjs <base-url>'); process.exit(2); }
const checks = [
  ['/', 200, 'DevVerse'],
  ['/projects', 200, 'প্রজেক্ট'],
  ['/blog', 200, 'ব্লগ'],
  ['/contact', 200, 'যোগাযোগ'],
  ['/login', 200, 'Sign in'],
  ['/signup', 200, 'Sign up'],
  ['/this-page-does-not-exist', 404, ''],
];
let failed = 0;
for (const [path, status, text] of checks) {
  try {
    const res = await fetch(base + path, { redirect: 'manual' });
    const body = await res.text();
    const ok = res.status === status && body.includes(text);
    if (!ok) failed++;
    console.log(ok ? 'PASS' : 'FAIL', path, res.status);
  } catch (e) { failed++; console.log('FAIL', path, e.message); }
}
// private pages must not leak content to anonymous visitors
for (const path of ['/dashboard', '/admin', '/admin/messages']) {
  const res = await fetch(base + path, { redirect: 'manual' });
  const body = await res.text();
  const ok = (res.status >= 300 && res.status < 400) || body.includes('NEXT_REDIRECT') || body.includes('/login');
  if (!ok) failed++;
  console.log(ok ? 'PASS' : 'FAIL', path, 'redirects anonymous users to /login');
}
const h = (await fetch(base + '/')).headers;
for (const k of ['x-frame-options', 'x-content-type-options', 'strict-transport-security']) {
  const ok = !!h.get(k); if (!ok) failed++;
  console.log(ok ? 'PASS' : 'FAIL', 'header', k);
}
console.log(failed ? `\n${failed} check(s) failed` : '\nAll smoke checks passed');
process.exit(failed ? 1 : 0);
