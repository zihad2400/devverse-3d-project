'use client';
import { useActionState } from 'react';
import { updateDisplayName } from '@/actions/auth';
import { Alert } from '@/components/ui';

export default function NameForm({ initial }) {
  const [state, action, pending] = useActionState(updateDisplayName, null);
  return (
    <form action={action} className="space-y-3">
      <Alert state={state} />
      <label htmlFor="display_name" className="block text-sm">প্রদর্শিত নাম</label>
      <div className="flex gap-2">
        <input id="display_name" name="display_name" defaultValue={initial} className="input input-bordered flex-1" minLength={2} maxLength={80} required />
        <button className="btn btn-primary" disabled={pending} type="submit">সেভ</button>
      </div>
    </form>
  );
}
