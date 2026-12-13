'use client';
import { useActionState } from 'react';
import { submitContact } from '@/actions/contact';
import { FieldError, Alert } from '@/components/ui';

export default function ContactForm() {
  const [state, formAction, pending] = useActionState(submitContact, null);
  const e = state?.errors || {};
  const v = state?.values || {};
  return (
    <form action={formAction} className="card-glow space-y-4 rounded-box p-6" noValidate key={state?.ok ? 'sent' : 'form'}>
      <Alert state={state} />
      {/* honeypot: hidden from humans and screen readers; bots fill it */}
      <div aria-hidden="true" style={{ position: 'absolute', left: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
        <label htmlFor="website">Website (ফাঁকা রাখুন)</label>
        <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div>
        <label htmlFor="name" className="mb-1 block text-sm">আপনার নাম</label>
        <input id="name" name="name" defaultValue={v.name} className="input input-bordered w-full" required minLength={2} maxLength={80} autoComplete="name" aria-invalid={!!e.name} aria-describedby="n-err" />
        <FieldError id="n-err" message={e.name} />
      </div>
      <div>
        <label htmlFor="email" className="mb-1 block text-sm">ইমেইল</label>
        <input id="email" name="email" type="email" defaultValue={v.email} className="input input-bordered w-full" required maxLength={254} autoComplete="email" aria-invalid={!!e.email} aria-describedby="e-err" />
        <FieldError id="e-err" message={e.email} />
      </div>
      <div>
        <label htmlFor="body" className="mb-1 block text-sm">বার্তা</label>
        <textarea id="body" name="body" defaultValue={v.body} className="textarea textarea-bordered h-36 w-full" required minLength={10} maxLength={2000} aria-invalid={!!e.body} aria-describedby="b-err" />
        <FieldError id="b-err" message={e.body} />
      </div>
      <button className="btn btn-secondary w-full" disabled={pending} type="submit">
        {pending && <span className="loading loading-spinner loading-sm" aria-hidden="true" />}
        বার্তা পাঠান
      </button>
    </form>
  );
}
