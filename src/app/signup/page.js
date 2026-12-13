import AuthForm from '@/components/AuthForm';
import { signUp } from '@/actions/auth';
import { safeNext } from '@/lib/validation';

export const metadata = { title: 'Sign up' };

export default async function SignupPage({ searchParams }) {
  const sp = await searchParams;
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <AuthForm mode="signup" action={signUp} next={safeNext(sp?.next)} />
    </div>
  );
}
