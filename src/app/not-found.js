import Link from 'next/link';
export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-6xl font-black text-gold">404</p>
      <h1 className="mt-4 text-2xl font-bold">এই পেজটি পাওয়া যায়নি</h1>
      <Link href="/" className="btn btn-primary mt-6">হোমে ফিরে যান</Link>
    </div>
  );
}
