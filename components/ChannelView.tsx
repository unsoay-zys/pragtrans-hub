import { Suspense } from "react";
import { getArticles, getJournalsForField } from "@/lib/data";
import type { Field } from "@/lib/types";
import type { DictKey } from "@/lib/i18n";
import { PageHeader } from "./PageHeader";
import { Filters } from "./Filters";
import { ArticleFeed } from "./ArticleFeed";

export interface ChannelSearchParams {
  tier?: string;
  time?: string;
  journal?: string;
}

/** 语用学 / 翻译学频道共用视图（服务端组件：数据随筛选参数在服务端过滤） */
export async function ChannelView({
  field,
  titleKey,
  descKey,
  searchParams,
}: {
  field: Field;
  titleKey: DictKey;
  descKey: DictKey;
  searchParams: ChannelSearchParams;
}) {
  const [articles, journals] = await Promise.all([
    getArticles({
      field,
      tier: searchParams.tier,
      time: searchParams.time,
      journalId: searchParams.journal,
    }),
    getJournalsForField(field),
  ]);

  return (
    <div>
      <PageHeader titleKey={titleKey} descKey={descKey} accentField={field} />
      <div className="flex flex-col gap-6 lg:flex-row">
        <Suspense fallback={null}>
          <Filters
            journals={journals}
            basePath={`/${field === "both" ? "crossover" : field}`}
            resultCount={articles.length}
          />
        </Suspense>
        <div className="min-w-0 flex-1">
          <ArticleFeed articles={articles} field={field} />
        </div>
      </div>
    </div>
  );
}
