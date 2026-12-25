export type Field = "pragmatics" | "translation" | "both";
export type Tier = "T1" | "T2" | "T3";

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
  journals: Pick<JournalRef, "name" | "tier"> | null;
}
