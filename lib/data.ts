import { supabase } from "./supabase";
import type { Article, BookReview, Field, Journal } from "./types";

const ARTICLE_SELECT =
  "id, doi, unique_key, title, abstract, authors, journal_id, publication_date, fields, is_featured, url, cited_by_count, is_oa, oa_url, journals(name, tier, field)";

export type TimeRange = "7d" | "30d" | "90d" | "ytd" | "all";

/** 时间范围 → 起始日期（ytd = 2026 年初至今，建库元年） */
export function timeToSince(time?: string): string | null {
  const now = new Date();
  const fmt = (d: Date) => d.toISOString().slice(0, 10);
  switch (time as TimeRange) {
    case "7d":
      return fmt(new Date(now.getTime() - 7 * 86400000));
    case "30d":
      return fmt(new Date(now.getTime() - 30 * 86400000));
    case "90d":
      return fmt(new Date(now.getTime() - 90 * 86400000));
    case "ytd":
      return "2026-01-01";
    default:
      return null;
  }
}

/** 本周精读 / 推荐（is_featured = true） */
export async function getFeatured(): Promise<Article[]> {
  const { data } = await supabase
    .from("articles")
    .select(ARTICLE_SELECT)
    .eq("is_featured", true)
    .order("publication_date", { ascending: false })
    .limit(6);
  return (data ?? []) as unknown as Article[];
}

/** 某学科最新 N 篇（首页双栏用） */
export async function getLatest(field: Field, limit = 10): Promise<Article[]> {
  const { data } = await supabase
    .from("articles")
    .select(ARTICLE_SELECT)
    .contains("fields", [field])
    .order("publication_date", { ascending: false })
    .limit(limit);
  return (data ?? []) as unknown as Article[];
}

export interface ArticleFilter {
  field: Field;
  tier?: string;
  time?: string;
  journalId?: string;
  limit?: number;
}

/** 频道页文献流：等级 / 时间 / 期刊筛选 */
export async function getArticles(f: ArticleFilter): Promise<Article[]> {
  let query = supabase
    .from("articles")
    .select(
      "id, doi, unique_key, title, abstract, authors, journal_id, publication_date, fields, is_featured, url, cited_by_count, is_oa, oa_url, journals!inner(name, tier, field)"
    )
    .contains("fields", [f.field])
    .order("publication_date", { ascending: false })
    .limit(f.limit ?? 200);

  if (f.tier) query = query.eq("journals.tier", f.tier);
  if (f.journalId) query = query.eq("journal_id", f.journalId);
  const since = timeToSince(f.time);
  if (since) query = query.gte("publication_date", since);

  const { data } = await query;
  return (data ?? []) as unknown as Article[];
}

/** 交叉前沿：同时带有两个学科标签 */
export async function getCrossover(): Promise<Article[]> {
  const { data } = await supabase
    .from("articles")
    .select(ARTICLE_SELECT)
    .contains("fields", ["pragmatics", "translation"])
    .order("publication_date", { ascending: false })
    .limit(200);
  return (data ?? []) as unknown as Article[];
}

/** 书评广场：期刊书评 + LINGUIST List 书评（含投稿雷达所需卷期与机构元数据） */
export async function getBookReviews(): Promise<BookReview[]> {
  const { data } = await supabase
    .from("book_reviews")
    .select(
      "id, source, review_title, reviewed_book_title, reviewed_book_authors, reviewer, publication_date, url, doi, volume, issue, is_cn_author, journals(name, tier, field)"
    )
    .order("publication_date", { ascending: false })
    .limit(1000);
  return (data ?? []) as unknown as BookReview[];
}

/** JCR 分区展示顺序：Q1→Q4→A&HCI→ESCI（避免字符串排序把 A&HCI 排在 Q1 前） */
const TIER_RANK: Record<string, number> = {
  Q1: 1,
  Q2: 2,
  Q3: 3,
  Q4: 4,
  "A&HCI": 5,
  ESCI: 6,
};
/** 学科归属顺序：语用学在前、翻译学在后、交叉最后 */
const FIELD_RANK: Record<string, number> = {
  pragmatics: 1,
  translation: 2,
  both: 3,
};
const byTier = (a: Journal, b: Journal) =>
  (TIER_RANK[a.tier] ?? 9) - (TIER_RANK[b.tier] ?? 9) ||
  a.name.localeCompare(b.name);

/** 期刊目录（25 本）：先按学科分组，再按 JCR 分区从高到低，同分区按刊名字母序 */
export async function getJournals(): Promise<Journal[]> {
  const { data } = await supabase.from("journals").select("*");
  return ((data ?? []) as Journal[]).sort(
    (a, b) =>
      (FIELD_RANK[a.field] ?? 9) - (FIELD_RANK[b.field] ?? 9) || byTier(a, b)
  );
}

/** 频道页筛选器候选：某学科（含 both）期刊清单 */
export async function getJournalsForField(field: Field): Promise<Journal[]> {
  const { data } = await supabase
    .from("journals")
    .select("*")
    .or(`field.eq.${field},field.eq.both`);
  return ((data ?? []) as Journal[]).sort(byTier);
}
