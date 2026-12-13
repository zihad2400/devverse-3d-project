export function FieldError({ id, message }) {
  if (!message) return null;
  return <p id={id} role="alert" className="mt-1 text-sm text-error">{message}</p>;
}

export function Alert({ state }) {
  if (!state?.message) return null;
  return (
    <div role={state.ok ? 'status' : 'alert'} className={`alert ${state.ok ? 'alert-success' : 'alert-error'} alert-soft mb-4`}>
      <span>{state.message}</span>
    </div>
  );
}

export function Spinner({ label = 'লোড হচ্ছে…' }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-base-content/70" role="status">
      <span className="loading loading-spinner loading-md text-primary" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function EmptyState({ title, hint }) {
  return (
    <div className="card-glow rounded-box p-10 text-center">
      <p className="text-lg font-semibold">{title}</p>
      {hint && <p className="mt-2 text-base-content/60">{hint}</p>}
    </div>
  );
}

export function ErrorState({ title = 'ডেটা লোড করা যায়নি', hint = 'একটু পরে আবার চেষ্টা করুন।' }) {
  return (
    <div role="alert" className="rounded-box border border-error/40 bg-error/10 p-8 text-center">
      <p className="text-lg font-semibold text-error">{title}</p>
      <p className="mt-2 text-base-content/70">{hint}</p>
    </div>
  );
}

export function PageTitle({ title, subtitle }) {
  return (
    <div className="mb-8">
      <h1 className="text-3xl font-bold md:text-4xl">{title}</h1>
      {subtitle && <p className="mt-2 text-base-content/70">{subtitle}</p>}
    </div>
  );
}
