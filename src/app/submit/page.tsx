import { loggedInProtectedPage } from '@/lib/page-protection';
import SubmitReportForm from '@/components/SubmitReportForm';
import { auth } from '@/lib/auth';

/** Add Report page. Only signed-in users can submit a report. */
const SubmitPage = async () => {
  const session = await auth();
  loggedInProtectedPage(
    session as {
      user: { email: string; id: string; name: string };
    } | null,
  );
  return (
    <main>
      <SubmitReportForm />
    </main>
  );
};

export default SubmitPage;
