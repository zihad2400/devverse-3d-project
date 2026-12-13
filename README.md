# DevVerse 3D — আমার Portfolio এখন একটা 3D রুম!

Next.js (App Router) + React Three Fiber + Supabase দিয়ে তৈরি 3D developer portfolio।
Scroll করলে ক্যামেরা ঘরের ভেতর দিয়ে চলে। মনিটরে ক্লিক করলে প্রজেক্ট, বইয়ে ক্লিক করলে ব্লগ, ডেস্কের ফোনে ক্লিক করলে যোগাযোগ ফর্ম, আর দেয়ালের প্রতিটি ফ্রেম এক-একটি প্রজেক্ট।

## ফোল্ডার
```
~/projects/devverse-3d   ← এই অ্যাপ
~/projects/db-hub        ← সব Supabase migration (শুধু এখানেই)
   supabase/migrations/20261213000000_p01_devverse_3d.sql
   supabase/seeds/p01_devverse_3d_seed.sql      ← demo data
   supabase/tests/rls-test.mjs                  ← RLS পরীক্ষা
```

## ১. লোকাল সেটআপ
```bash
cd ~/projects/devverse-3d
git pull --rebase origin main     # প্রতিবার কাজ শুরুর আগে
npm install
cp .env.example .env.local        # তারপর nano .env.local দিয়ে মান বসান
npm test                          # validation unit test
npm run dev                       # http://localhost:3000
```

### .env.local-এর মান (Supabase Dashboard → Project Settings → API)
| নাম | কোথায় পাবেন | public? |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL | হ্যাঁ |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable (anon) key | হ্যাঁ |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role / secret key | **না, কখনো commit নয়** |
| `NEXT_PUBLIC_SITE_URL` | লোকালে `http://localhost:3000`, Vercel-এ আপনার ডোমেইন | হ্যাঁ |
| `ADMIN_EMAILS` | আপনার ইমেইল (কমা দিয়ে একাধিক) | না |
| `RATE_LIMIT_SALT` | যেকোনো random লেখা (ঐচ্ছিক) | না |

## ২. ডেটাবেজ (shared Supabase project)
```bash
cd ~/projects/db-hub
mkdir -p supabase/migrations supabase/seeds supabase/tests
# এই প্রজেক্টের supabase/ ফোল্ডারের ফাইলগুলো এখানে কপি করুন (zip থেকে)
npx supabase link --project-ref <আপনার-project-ref>
npx supabase db push --dry-run     # কী কী চলবে দেখুন, ঠিক থাকলে নিচেরটা
npx supabase db push
```
Demo data: Supabase Dashboard → SQL Editor-এ `p01_devverse_3d_seed.sql` পেস্ট করে Run করুন।
(পরে মুছতে: `delete from p01_projects where slug like 'demo-%'; delete from p01_posts where slug like 'demo-%';`)

RLS পরীক্ষা (ডেটাবেজ ছাড়াই, in-memory): `cd ~/projects/db-hub && npm i --no-save @electric-sql/pglite && node supabase/tests/rls-test.mjs`

## ৩. Supabase Auth সেটিং (Authentication → URL Configuration)
- **Site URL:** `https://<আপনার-app>.vercel.app`
- **Redirect URLs** (সবগুলো যোগ করুন):
  - `http://localhost:3000/**`
  - `https://<আপনার-app>.vercel.app/**`
  - `https://<আপনার-app>.vercel.app/auth/callback`
  - `http://localhost:3000/auth/callback`
- **Email confirmation চালু রাখুন।** `ADMIN_EMAILS`-এ থাকা ইমেইল শুধু *verified* হলেই admin হয়।

## ৪. Admin হওয়ার নিয়ম
`ADMIN_EMAILS`-এ নিজের ইমেইল দিন → সেই ইমেইলে Sign up করে confirm করুন → Sign in করলেই server আপনার `p01_profiles.role` `admin` করে দেবে। এরপর `/admin` খুলবে। Client থেকে role পাঠানোর কোনো পথ নেই; RLS-ও role বদলাতে দেয় না।

## ৫. GitHub ও Vercel
```bash
cd ~/projects/devverse-3d
git status
git add .
git commit -m "feat: DevVerse 3D"
git push
```
Vercel (vercel.com → Add New → Project → GitHub repo import) → **Environment Variables**-এ যোগ করুন:
`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SITE_URL` (আপনার Vercel ডোমেইন), `ADMIN_EMAILS`, `RATE_LIMIT_SALT` → Deploy।
Deploy হওয়ার পর Supabase-এর Site URL / Redirect URLs (ধাপ ৩) আসল ডোমেইন দিয়ে আপডেট করুন।

## ৬. Live smoke test
```bash
node scripts/smoke.mjs https://<আপনার-app>.vercel.app
```

## ৭. ৬০ সেকেন্ডের ভিডিওর ৬টি স্ক্রিন
1. হিরো: "আমার Portfolio এখন একটা 3D রুম!" (০–৮ সেকেন্ড)
2. Scroll করে মনিটরে ঢোকা, তারপর বইয়ের তাক (৮–২০)
3. দেয়ালের প্রজেক্ট ফ্রেমে ক্লিক → প্রজেক্ট detail (২০–৩০)
4. ফোনে ক্লিক → যোগাযোগ ফর্ম পূরণ করে পাঠানো (৩০–৩৯)
5. Sign in → ড্যাশবোর্ড (role badge সহ) (৩৯–৪৬)
6. Admin Panel: নতুন প্রজেক্ট + ছবি আপলোড, তারপর হোমে নতুন ফ্রেম দেখানো (৪৬–৬০)

## নিরাপত্তা সারাংশ
- সব টেবিলে RLS চালু ও explicit policy; `p01_projects` bucket: public read, admin-only write।
- `p01_messages`-এ client insert policy নেই; server validate + rate limit (১০ মিনিটে ৩টি/IP) + honeypot করে service-role দিয়ে সেভ করে।
- Service-role key শুধু `server-only` মডিউলে। Public env শুধু `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `NEXT_PUBLIC_SITE_URL`।
- `auth.users`-এ কোনো trigger নেই; profile তৈরি হয় server code-এ (upsert)।
- সব টেক্সট React escape করে দেখায়; blog body plain text; redirect `next` শুধু relative path।
- `next.config.mjs`-এ security headers।

## যা এখনো করা হয়নি / সীমাবদ্ধতা
- আসল Supabase প্রজেক্টে auth, admin CRUD ও contact flow আমি চালিয়ে দেখিনি (আমার কাছে আপনার Supabase/Vercel/GitHub access নেই)। migration ও RLS পরীক্ষা হয়েছে in-memory Postgres-এ; অ্যাপের build, route ও 3D headless browser-এ পরীক্ষা হয়েছে।
- Playwright end-to-end test নেই; শুধু unit test (`npm test`) ও smoke script আছে।
- Content Security Policy (CSP) যোগ করা হয়নি (Next inline script-এর সাথে nonce দরকার)।
- 3D মডেল সব procedural, কোনো বাইরের glTF নেই, তাই credit দরকার নেই।
- Password reset / OAuth নেই।
- Real phone-এ FPS মাপা হয়নি। pixel ratio ≤ 1.5, ৩টি আলো, shadow নেই, texture ও geometry dispose করা।
