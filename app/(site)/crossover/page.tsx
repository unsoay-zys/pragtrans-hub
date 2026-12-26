import { getCrossover } from "@/lib/data";
import { PageHeader } from "@/components/PageHeader";
import { ArticleFeed } from "@/components/ArticleFeed";

export const revalidate = 300;

export default async function CrossoverPage() {
  const articles = await getCrossover();
  return (
    <div>
      <PageHeader
        titleKey="nav.crossover"
        descKey="pages.crossoverDesc"
        accentField="both"
      />
      <ArticleFeed articles={articles} field="both" />
    </div>
  );
}
