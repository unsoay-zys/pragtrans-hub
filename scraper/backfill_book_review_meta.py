#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
PragTrans Hub — 存量书评投稿雷达元数据回填

背景：book_reviews 表新增 volume / issue / is_cn_author 三个字段后，
线上已抓取的存量书评这三列仍为空 / false。本脚本按 DOI（或 unique_key 中的
OpenAlex ID）反向查询 OpenAlex，补齐三列。逻辑与 fetch_papers.py 完全同源
（直接复用 extract_review_meta），保证回填与日常增量同步口径一致。

用法（在项目根目录执行）：
  py scraper/backfill_book_review_meta.py --dry-run        # 只查询预览，不写库
  py scraper/backfill_book_review_meta.py                 # 正式回填
  py scraper/backfill_book_review_meta.py --limit 10      # 只处理前 10 条（测试）

前置条件：请先在 Supabase SQL Editor 执行 supabase/alter_book_reviews_meta.sql。
"""

import argparse
import sys

import fetch_papers as fp

DOI_BATCH = 50


def normalize_doi(doi):
    return (
        (doi or "")
        .replace("https://doi.org/", "")
        .replace("http://dx.doi.org/", "")
        .strip()
        .lower()
    )


def openalex_works_by_dois(dois):
    """按 DOI 批量查 OpenAlex works，返回 {normalized_doi: work}。"""
    out = {}
    uniq = list(dict.fromkeys(d for d in dois if d))
    for i in range(0, len(uniq), DOI_BATCH):
        batch = uniq[i : i + DOI_BATCH]
        filt = "doi:" + "|".join(batch)
        try:
            r = fp.http_get(
                f"{fp.OPENALEX_BASE}/works",
                params={"filter": filt, "per-page": 200, "mailto": fp.MAILTO},
            )
        except RuntimeError as e:
            print(f"  [WARN] DOI 批次 {i // DOI_BATCH + 1} 查询失败: {e}")
            continue
        for w in r.json().get("results", []):
            d = normalize_doi(w.get("doi"))
            if d:
                out[d] = w
        print(f"  DOI 批次 {i // DOI_BATCH + 1}: 命中 {len(r.json().get('results', []))} 条")
    return out


def openalex_work_by_id(oa_id):
    """按 OpenAlex work ID 单条查询。"""
    try:
        r = fp.http_get(
            f"{fp.OPENALEX_BASE}/works/{oa_id}",
            params={"mailto": fp.MAILTO},
        )
        return r.json()
    except RuntimeError as e:
        print(f"  [WARN] OpenAlex ID {oa_id} 查询失败: {e}")
        return None


def oa_id_from_unique_key(unique_key):
    """从 'rev:oa:W12345' 中提取 'W12345'；DOI 型返回 None。"""
    if unique_key and unique_key.startswith("rev:oa:"):
        return unique_key[len("rev:oa:") :]
    return None


def main():
    ap = argparse.ArgumentParser(description="PragTrans Hub 存量书评元数据回填")
    ap.add_argument("--dry-run", action="store_true", help="只查询并打印，不写库")
    ap.add_argument("--limit", type=int, default=0, help="只处理前 N 条（0=不限）")
    args = ap.parse_args()

    fp.require_config()
    rows = fp.sb_get(
        "book_reviews",
        {"select": "id, doi, unique_key, source, review_title", "source": "eq.journal"},
    )
    if args.limit:
        rows = rows[: args.limit]
    print(f"[INFO] 待回填的期刊书评 {len(rows)} 条（LINGUIST List 书评无 OpenAlex 元数据，跳过）")

    # 先用 DOI 批量查询（覆盖绝大多数 journal 书评）
    dois = [normalize_doi(r.get("doi")) for r in rows]
    by_doi = openalex_works_by_dois(dois)

    matched = 0
    cn_count = 0
    with_volume = 0
    written = 0

    for r in rows:
        d = normalize_doi(r.get("doi"))
        w = by_doi.get(d) if d else None
        # DOI 未命中时尝试 unique_key 里的 OpenAlex ID
        if w is None:
            oa_id = oa_id_from_unique_key(r.get("unique_key"))
            if oa_id:
                w = openalex_work_by_id(oa_id)

        if w is None:
            print(f"  [MISS] {r['review_title'][:70]}")
            continue

        volume, issue, is_cn_author = fp.extract_review_meta(w)
        matched += 1
        cn_count += int(is_cn_author)
        with_volume += int(bool(volume or issue))
        if args.dry_run:
            print(
                f"  [DRY] vol={volume} issue={issue} cn={is_cn_author} | "
                f"{r['review_title'][:60]}"
            )
            continue

        fp.sb_patch(
            "book_reviews",
            "id",
            r["id"],
            {"volume": volume, "issue": issue, "is_cn_author": is_cn_author},
        )
        written += 1

    print(
        f"[DONE] 总计 {len(rows)} 条 | OpenAlex 命中 {matched} 条 | "
        f"有卷期 {with_volume} 条 | 中国学者 {cn_count} 条 | 写回 {written} 条"
        + ("（dry-run，未写库）" if args.dry_run else "")
    )


if __name__ == "__main__":
    main()
