import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export const metadata = {
  metadataBase: process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL) : undefined,
  title: { default: 'DevVerse 3D — আমার Portfolio এখন একটা 3D রুম!', template: '%s · DevVerse 3D' },
  description: 'Immersive 3D developer portfolio: প্রজেক্ট, ব্লগ ও যোগাযোগ, সবকিছু একটি 3D রুমের ভেতরে।',
  openGraph: { title: 'DevVerse 3D', description: 'আমার Portfolio এখন একটা 3D রুম!', type: 'website' },
};

export const viewport = { themeColor: '#05080F', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="bn" data-theme="devverse">
      <body className="min-h-screen bg-base-100 antialiased">
        <a href="#main" className="sr-only-focusable btn btn-secondary btn-sm absolute left-2 top-2 z-[100]">মূল কনটেন্টে যান</a>
        <Navbar />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
