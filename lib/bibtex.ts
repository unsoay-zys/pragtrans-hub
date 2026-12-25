import type { Article } from "./types";

/** 生成 BibTeX 条目（一键复制导入 Zotero） */
export function toBibtex(a: Article): string {
  const year = a.publication_date?.slice(0, 4) ?? "";
  const month = a.publication_date?.slice(5, 7) ?? "";
  const firstAuthor = a.authors[0] ?? "Anonymous";
  const surname = firstAuthor.trim().split(/\s+/).pop() ?? "Anonymous";
  const firstWord =
    a.title
      .replace(/[^A-Za-z0-9 ]/g, "")
      .split(/\s+/)
      .find((w) => w.length > 2) ?? "untitled";
  const key = `${surname}${year}${firstWord}`;

  const lines: string[] = [`@article{${key},`];
  lines.push(`  title   = {${a.title}},`);
  if (a.authors.length > 0) {
    lines.push(`  author  = {${a.authors.join(" and ")}},`);
  }
  if (a.journals?.name) lines.push(`  journal = {${a.journals.name}},`);
  if (year) lines.push(`  year    = {${year}},`);
  if (month) lines.push(`  month   = {${month}},`);
  if (a.doi) lines.push(`  doi     = {${a.doi}},`);
  if (a.url) lines.push(`  url     = {${a.url}},`);
  if (a.abstract) {
    // 折叠换行，避免破坏 BibTeX 解析
    lines.push(`  abstract = {${a.abstract.replace(/\s+/g, " ")}},`);
  }
  lines.push("}");
  return lines.join("\n");
}
