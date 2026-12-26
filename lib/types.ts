export type Field = "pragmatics" | "translation" | "both";
/** JCR 分区（Web of Science / Clarivate，按影响因子 JIF 的学科最佳分区）；
 *  A&HCI = 仅被艺术与人文引文索引收录、无 JCR 分区；
 *  ESCI  = 仅被新兴来源引文索引收录、无 JCR 分区。 */
export type Tier = "Q1" | "Q2" | "Q3" | "Q4" | "A&HCI" | "ESCI";

export interface Journal {
  id: string;
  name: string;
  issn: string | null;
  eissn: string | null;
  field: Field;
  tier: Tier;
  needs_keyword_filter: boolean;
  openalex_source_id: string | null;
  publisher: string | null;
}

/** Supabase 关联查询返回的期刊摘要 */
export interface JournalRef {
  name: string;
  tier: Tier;
  field: Field;
}

export interface Article {
  id: string;
  doi: string | null;
  unique_key: string;
  title: string;
  abstract: string | null;
  authors: string[];
  journal_id: string;
  publication_date: string | null;
  fields: Field[];
  is_featured: boolean;
  url: string | null;
  cited_by_count: number;
  is_oa?: boolean | null;
  oa_url?: string | null;
  journals: JournalRef | null;
}

export interface BookReview {
  id: string;
  source: "journal" | "linguist_list";
  review_title: string;
  reviewed_book_title: string | null;
  reviewed_book_authors: string | null;
  reviewer: string | null;
  publication_date: string | null;
  url: string | null;
  doi: string | null;
  volume: string | null;
  issue: string | null;
  is_cn_author: boolean;
  journals: JournalRef | null;
}
