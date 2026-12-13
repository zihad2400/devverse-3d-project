import AuthForm from '@/components/AuthForm';
import { signIn } from '@/actions/auth';
import { safeNext } from '@/lib/validation';

export const metadata = { title: 'Sign in' };

export default async function LoginPage({ searchParams }) {
  const sp = await searchParams;
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      {sp?.error === 'auth' && <p role="alert" className="mx-auto mb-4 max-w-md text-center text-error">Sign in সম্পন্ন করা যায়নি। আবার চেষ্টা করুন।</p>}
      <AuthForm mode="login" action={signIn} next={safeNext(sp?.next)} />
    </div>
  );
}
