import { getJournals } from "@/lib/data";
import { PageHeader } from "@/components/PageHeader";
import { JournalsTable } from "@/components/JournalsTable";

export const revalidate = 300;

export default async function JournalsPage() {
  const journals = await getJournals();
  return (
    <div>
      <PageHeader titleKey="nav.journals" descKey="pages.journalsDesc" />
      <JournalsTable journals={journals} />
    </div>
  );
}
