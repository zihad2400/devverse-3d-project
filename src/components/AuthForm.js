'use client';
import { useActionState } from 'react';
import Link from 'next/link';
import { FieldError, Alert } from '@/components/ui';

export default function AuthForm({ mode, action, next }) {
  const [state, formAction, pending] = useActionState(action, null);
  const signup = mode === 'signup';
  const e = state?.errors || {};
  return (
    <form action={formAction} className="card-glow mx-auto w-full max-w-md space-y-4 rounded-box p-6" noValidate>
      <h1 className="text-2xl font-bold">{signup ? 'নতুন অ্যাকাউন্ট খুলুন' : 'Sign in করুন'}</h1>
      <Alert state={state} />
      <input type="hidden" name="next" value={next || '/dashboard'} />
      {signup && (
        <div>
          <label htmlFor="display_name" className="mb-1 block text-sm">আপনার নাম</label>
          <input id="display_name" name="display_name" className="input input-bordered w-full" autoComplete="name" required minLength={2} maxLength={80} aria-invalid={!!e.display_name} aria-describedby="dn-err" />
          <FieldError id="dn-err" message={e.display_name} />
        </div>
      )}
      <div>
        <label htmlFor="email" className="mb-1 block text-sm">ইমেইল</label>
        <input id="email" name="email" type="email" className="input input-bordered w-full" autoComplete="email" required aria-invalid={!!e.email} aria-describedby="em-err" />
        <FieldError id="em-err" message={e.email} />
      </div>
      <div>
        <label htmlFor="password" className="mb-1 block text-sm">Password (কমপক্ষে ৮ অক্ষর)</label>
        <input id="password" name="password" type="password" className="input input-bordered w-full" autoComplete={signup ? 'new-password' : 'current-password'} required minLength={8} maxLength={72} aria-invalid={!!e.password} aria-describedby="pw-err" />
        <FieldError id="pw-err" message={e.password} />
      </div>
      <button className="btn btn-primary w-full" disabled={pending} type="submit">
        {pending && <span className="loading loading-spinner loading-sm" aria-hidden="true" />}
        {signup ? 'Sign up' : 'Sign in'}
      </button>
      <p className="text-center text-sm text-base-content/70">
        {signup ? (<>আগে থেকেই অ্যাকাউন্ট আছে? <Link className="link link-primary" href="/login">Sign in</Link></>) : (<>অ্যাকাউন্ট নেই? <Link className="link link-primary" href="/signup">Sign up</Link></>)}
      </p>
    </form>
  );
}
