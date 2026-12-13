import ContactForm from '@/components/ContactForm';
import { PageTitle } from '@/components/ui';

export const metadata = { title: 'যোগাযোগ' };

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <PageTitle title="যোগাযোগ করুন" subtitle="প্রজেক্ট, কাজ বা শুধু হ্যালো বলতে, বার্তা পাঠান।" />
      <ContactForm />
    </div>
  );
}
