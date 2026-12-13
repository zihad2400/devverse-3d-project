'use client';
import { useActionState } from 'react';
import { saveProject } from '@/actions/admin';
import { FieldError, Alert } from '@/components/ui';

export default function ProjectForm({ project }) {
  const [state, action, pending] = useActionState(saveProject, null);
  const e = state?.errors || {};
  return (
    <form action={action} className="card-glow space-y-4 rounded-box p-6" noValidate>
      <Alert state={state} />
      {project && <input type="hidden" name="id" value={project.id} />}
      {project?.image_path && <input type="hidden" name="existing_image_path" value={project.image_path} />}
      <div>
        <label htmlFor="title" className="mb-1 block text-sm">Title</label>
        <input id="title" name="title" defaultValue={project?.title} className="input input-bordered w-full" required maxLength={120} />
        <FieldError message={e.title} />
      </div>
      <div>
        <label htmlFor="slug" className="mb-1 block text-sm">Slug (ফাঁকা রাখলে title থেকে তৈরি হবে)</label>
        <input id="slug" name="slug" defaultValue={project?.slug} className="input input-bordered w-full" maxLength={80} placeholder="my-project" />
        <FieldError message={e.slug} />
      </div>
      <div>
        <label htmlFor="summary" className="mb-1 block text-sm">Summary</label>
        <textarea id="summary" name="summary" defaultValue={project?.summary} className="textarea textarea-bordered h-32 w-full" maxLength={2000} />
        <FieldError message={e.summary} />
      </div>
      <div>
        <label htmlFor="demo_url" className="mb-1 block text-sm">Demo URL</label>
        <input id="demo_url" name="demo_url" defaultValue={project?.demo_url ?? ''} className="input input-bordered w-full" placeholder="https://..." maxLength={500} />
        <FieldError message={e.demo_url} />
      </div>
      <div>
        <label htmlFor="image" className="mb-1 block text-sm">ছবি (JPG/PNG/WebP/AVIF, সর্বোচ্চ ২MB){project?.image_path ? ' — নতুন ছবি দিলে বদলে যাবে' : ''}</label>
        <input id="image" name="image" type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="file-input file-input-bordered w-full" />
        <FieldError message={e.image} />
      </div>
      <button className="btn btn-primary" disabled={pending} type="submit">
        {pending && <span className="loading loading-spinner loading-sm" aria-hidden="true" />}
        {project ? 'আপডেট করুন' : 'প্রজেক্ট যোগ করুন'}
      </button>
    </form>
  );
}
