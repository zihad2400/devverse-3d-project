'use client';
export default function Error({ reset }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center" role="alert">
      <h1 className="text-2xl font-bold text-error">কিছু একটা ভুল হয়েছে</h1>
      <p className="mt-3 text-base-content/70">পেজটি লোড করা যায়নি। আবার চেষ্টা করুন।</p>
      <button className="btn btn-primary mt-6" onClick={() => reset()}>আবার চেষ্টা করুন</button>
    </div>
  );
}
