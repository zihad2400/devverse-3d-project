'use client';
import { useActionState } from 'react';
import { savePost } from '@/actions/admin';
import { FieldError, Alert } from '@/components/ui';

export default function PostForm({ post }) {
  const [state, action, pending] = useActionState(savePost, null);
  const e = state?.errors || {};
  return (
    <form action={action} className="card-glow space-y-4 rounded-box p-6" noValidate>
      <Alert state={state} />
      {post && <input type="hidden" name="id" value={post.id} />}
      <div>
        <label htmlFor="title" className="mb-1 block text-sm">Title</label>
        <input id="title" name="title" defaultValue={post?.title} className="input input-bordered w-full" required maxLength={160} />
        <FieldError message={e.title} />
      </div>
      <div>
        <label htmlFor="slug" className="mb-1 block text-sm">Slug (ফাঁকা রাখলে title থেকে তৈরি হবে)</label>
        <input id="slug" name="slug" defaultValue={post?.slug} className="input input-bordered w-full" maxLength={80} placeholder="my-first-post" />
        <FieldError message={e.slug} />
      </div>
      <div>
        <label htmlFor="body" className="mb-1 block text-sm">লেখা (প্যারাগ্রাফ আলাদা করতে একটি ফাঁকা লাইন দিন)</label>
        <textarea id="body" name="body" defaultValue={post?.body} className="textarea textarea-bordered h-64 w-full" maxLength={50000} />
        <FieldError message={e.body} />
      </div>
      <label className="label cursor-pointer justify-start gap-3">
        <input type="checkbox" name="published" defaultChecked={post?.published} className="checkbox checkbox-primary" />
        <span>Publish করুন (বন্ধ থাকলে draft)</span>
      </label>
      <button className="btn btn-primary" disabled={pending} type="submit">
        {pending && <span className="loading loading-spinner loading-sm" aria-hidden="true" />}
        {post ? 'আপডেট করুন' : 'পোস্ট যোগ করুন'}
      </button>
    </form>
  );
}
