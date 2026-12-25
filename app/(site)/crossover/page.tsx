import { getCrossover } from "@/lib/data";
import { PageHeader } from "@/components/PageHeader";
import { ArticleList } from "@/components/ArticleList";

export const revalidate = 300;

export default async function CrossoverPage() {
  const articles = await getCrossover();
  return (
    <div>
      <PageHeader
        titleKey="nav.crossover"
        descKey="pages.crossoverDesc"
      />
      <ArticleList articles={articles} />
    </div>
  );
}
