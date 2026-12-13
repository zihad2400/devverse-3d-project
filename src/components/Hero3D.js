'use client';
import { Component, useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

// The Canvas is loaded on the client only.
const Scene3D = dynamic(() => import('./Scene3D'), { ssr: false });

const STAGES = [
  { title: 'আমার Portfolio এখন একটা 3D রুম!', text: 'Scroll করে ঘরের ভেতরে ঢুকুন, আর যেকোনো জিনিসে ক্লিক বা ট্যাপ করুন।', href: null },
  { title: 'মনিটরে আমার প্রজেক্ট', text: 'স্ক্রিনে ক্লিক করলে সব প্রজেক্টের তালিকা খুলবে।', href: '/projects', cta: 'প্রজেক্ট দেখুন' },
  { title: 'বইয়ের তাকে আমার ব্লগ', text: 'প্রযুক্তি নিয়ে লেখা পোস্টগুলো তাকের বইগুলোতে।', href: '/blog', cta: 'ব্লগ পড়ুন' },
  { title: 'ডেস্কের ফোন: যোগাযোগ', text: 'ফোনে ক্লিক করুন, অথবা সরাসরি বার্তা পাঠান।', href: '/contact', cta: 'যোগাযোগ করুন' },
  { title: 'দেয়ালে সাজানো প্রজেক্ট', text: 'যেকোনো ফ্রেমে ক্লিক করলে সেই প্রজেক্টের বিস্তারিত পাবেন।', href: '/projects', cta: 'সব প্রজেক্ট' },
];

class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onError?.(); }
  render() { return this.state.failed ? null : this.props.children; }
}

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}

function QuickLinks() {
  return (
    <nav aria-label="দ্রুত লিংক" className="flex flex-wrap justify-center gap-2">
      <Link href="/projects" className="btn btn-primary btn-sm md:btn-md">🖥 প্রজেক্ট</Link>
      <Link href="/blog" className="btn btn-outline btn-primary btn-sm md:btn-md">📚 ব্লগ</Link>
      <Link href="/contact" className="btn btn-secondary btn-sm md:btn-md">☎ যোগাযোগ</Link>
    </nav>
  );
}

function StaticHero({ projects, reason }) {
  return (
    <section className="bg-grid px-4 py-20 text-center" aria-labelledby="hero-title">
      <h1 id="hero-title" className="mx-auto max-w-3xl text-4xl font-black leading-tight md:text-6xl">
        আমার <span className="text-gold">Portfolio</span> এখন একটা <span className="text-primary">3D</span> রুম!
      </h1>
      <p className="mx-auto mt-4 max-w-xl text-base-content/70">
        {reason === 'nowebgl' ? 'আপনার ব্রাউজারে WebGL চালু নেই, তাই সহজ ভার্সন দেখাচ্ছি।' : 'ডেভেলপার হিসেবে আমার কাজ, লেখা ও যোগাযোগের মাধ্যম এক জায়গায়।'}
      </p>
      <div className="mt-8"><QuickLinks /></div>
      {projects.length > 0 && (
        <ul className="mx-auto mt-8 flex max-w-3xl flex-wrap justify-center gap-2" aria-label="প্রজেক্ট">
          {projects.map((p) => (<li key={p.slug}><Link className="badge badge-lg badge-outline badge-primary" href={`/projects/${p.slug}`}>{p.title}</Link></li>))}
        </ul>
      )}
    </section>
  );
}

export default function Hero3D({ projects }) {
  const router = useRouter();
  const [mode, setMode] = useState('checking'); // checking | 3d | fallback | nowebgl
  const [reduced, setReduced] = useState(false);
  const [stage, setStage] = useState(0);
  const [hover, setHover] = useState(null);
  const [ready, setReady] = useState(false);
  const progressRef = useRef(0);
  const sectionRef = useRef(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = (e) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    setMode(hasWebGL() ? '3d' : 'nowebgl');
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (mode !== '3d' || reduced) { progressRef.current = 0; setStage(0); return; }
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
      progressRef.current = p;
      setStage(Math.min(STAGES.length - 1, Math.round(p * (STAGES.length - 1))));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); if (raf) cancelAnimationFrame(raf); };
  }, [mode, reduced]);

  const onNavigate = useCallback((href) => router.push(href), [router]);
  const onHover = useCallback((label) => setHover(label), []);

  if (mode === 'checking') return <StaticHero projects={[]} reason="loading" />;
  if (mode === 'nowebgl' || mode === 'fallback') return <StaticHero projects={projects} reason={mode} />;

  const s = STAGES[stage];
  const tall = !reduced;
  return (
    <section ref={sectionRef} className={tall ? 'relative h-[460vh]' : 'relative h-[100svh]'} aria-label="3D ডেভেলপার রুম">
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden bg-base-100">
        <div className="absolute inset-0" role="img" aria-label="একটি 3D ডেভেলপার রুম: ডেস্কে মনিটর, বাম পাশে বইয়ের তাক, ডান দেয়ালে প্রজেক্টের ফ্রেম">
          <SceneBoundary onError={() => setMode('fallback')}>
            <Scene3D projects={projects} progressRef={progressRef} reduced={reduced} onNavigate={onNavigate} onHover={onHover} onReady={() => setReady(true)} />
          </SceneBoundary>
        </div>

        {!ready && (
          <div className="absolute inset-0 flex items-center justify-center bg-base-100" role="status">
            <span className="loading loading-spinner loading-lg text-primary" aria-hidden="true" />
            <span className="ml-3">3D রুম লোড হচ্ছে…</span>
          </div>
        )}

        <div className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-base-100/90 to-transparent px-4 pb-16 pt-20 text-center">
          {stage === 0 ? (
            <h1 className="mx-auto max-w-3xl text-3xl font-black leading-tight drop-shadow md:text-6xl">
              আমার <span className="text-gold">Portfolio</span> এখন একটা <span className="text-primary">3D</span> রুম!
            </h1>
          ) : (
            <h2 className="mx-auto max-w-3xl text-2xl font-bold md:text-4xl">{s.title}</h2>
          )}
        </div>

        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-base-100 via-base-100/85 to-transparent px-4 pb-5 pt-16">
          <div className="mx-auto flex max-w-2xl flex-col items-center gap-3 text-center">
            <p aria-live="polite" className="text-base text-base-content/90 md:text-lg">{hover ? `👉 ${hover}` : s.text}</p>
            {s.href && <Link href={s.href} className="btn btn-secondary btn-sm md:btn-md">{s.cta} →</Link>}
            <QuickLinks />
            <div className="flex items-center gap-3 text-xs text-base-content/60">
              <span aria-hidden="true">{reduced ? '' : '↓ Scroll করুন'}</span>
              <button type="button" className="link" onClick={() => setMode('fallback')}>সহজ (2D) ভার্সনে যান</button>
            </div>
            <div className="flex gap-1.5" aria-hidden="true">
              {STAGES.map((_, i) => (<span key={i} className={`h-1.5 w-6 rounded-full ${i === stage ? 'bg-secondary' : 'bg-base-300'}`} />))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
