#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
PragTrans Hub — 文献抓取脚本
数据源：OpenAlex API（免费免 Key，mailto 进入 polite pool）+ LINGUIST List 书评 RSS
写入：Supabase (PostgREST UPSERT，service_role key 绕过 RLS)

用法：
  python fetch_papers.py --mode backfill            # 2026-01-01 至今（全年回填）
  python fetch_papers.py --mode daily               # 最近 7 天（每日增量）
  python fetch_papers.py --mode stats               # 只打印三张表行数
  调试参数：--limit-pages N  每刊最多翻 N 页（默认 0=不限）
            --journals "Journal of Pragmatics,Target"  只抓指定刊（测试用）
            --skip-linguist   跳过 LINGUIST List RSS
"""

import argparse
import datetime as dt
import json
import os
import re
import sys
import time
import xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime

import requests

# ----------------------------------------------------------------------------
# 配置
# ----------------------------------------------------------------------------
PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OPENALEX_BASE = "https://api.openalex.org"
# LINGUIST List 书评 RSS（来源：https://linguistlist.org/rss 页面列出的 Book Reviews 主题）
LINGUIST_REVIEW_FEEDS = [
    "https://linguistlist.org/issues/rss/review",
    "https://v2.linguistlist.org/issues/rss/review",  # 备用镜像
]
BACKFILL_START = dt.date(2026, 1, 1)
DAILY_DAYS = 7
PAGE_SIZE = 200
UPSERT_CHUNK = 100
REQUEST_TIMEOUT = 30

# ----------------------------------------------------------------------------
# 关键词池（启发式过滤，可随时调整）
# 仅对 journals.needs_keyword_filter = true 的宽口径期刊起“准入”作用；
# 学科标签 fields 的判定对全部文献生效（用于“交叉前沿”频道）。
# ----------------------------------------------------------------------------
PRAGMATICS_PATTERNS = [
    r"pragmati\w*", r"\b(?:im)?politeness\b", r"facework", r"face[- ](?:threaten|sav|want)",
    r"speech act", r"implicature\w*", r"presupposition\w*", r"\bdeixi[st]\w*|\bdeictic\b",
    r"relevance theory", r"cooperative principle", r"conversation analysis",
    r"discourse marker\w*", r"metapragmatic\w*", r"relational work", r"rapport management",
    r"\b(?:im)?polite\b", r"\bhonorific\w*", r"address (?:form|term|pronoun)\w*",
    r"\bhedg(?:e|es|ing)\b", r"\bmitigat\w+", r"\brefusal\w*\b", r"\bcompliment\w*\b",
    r"\bapolog(?:y|ies|ize|ise)\w*", r"\brequest strateg\w+", r"\birony\b|\bironic\b",
]
TRANSLATION_PATTERNS = [
    r"translat\w*", r"\binterpreter\w*\b", r"\binterpreting\b", r"locali[sz]ation",
    r"\bsubtitl\w*", r"\bdubbing\b|\bdubbed\b", r"machine translation",
    r"computer[- ]aided translation", r"\bCAT tool\w*", r"audiovisual translation",
    r"translation quality", r"translation competence", r"translator training",
    r"translation (?:studies|pedagogy|process|product|strateg\w+)",
    r"\bskopos\b", r"\buntranslat\w+", r"domesticat\w+|foreigni[sz]at\w+",
    r"source text|target text", r"culture[- ]specific item\w*",
    r"\b(?:consecutive|simultaneous|liaison|community|public service) interpreting\b",
    r"\bsight translation\b", r"corpus[- ](?:based|driven) translat\w+",
    r"\bequivalence\b", r"back[- ]translat\w+",
]
PRAG_RE = re.compile("|".join(f"(?:{p})" for p in PRAGMATICS_PATTERNS), re.IGNORECASE)
TRANS_RE = re.compile("|".join(f"(?:{p})" for p in TRANSLATION_PATTERNS), re.IGNORECASE)

# 书评标题特征：Book review / Review of / Reviewed work / Review essay 等
BOOK_REVIEW_TITLE_RE = re.compile(
    r"(?:"
    r"^\s*book[- ]reviews?\b"                       # Book review: ... / Book reviews
    r"|^\s*reviewed work\b"                         # Reviewed work: ...
    r"|^\s*review of\b"                             # Review of ...
    r"|^\s*review(?: essay)?\s*[:\-–—]"             # Review: ... / Review essay: ...
    r"|\bbook[- ]review\s+of\b"                     # A book review of ...
    r"|\breview of the book\b"                      # Review of the book ...
    r")",
    re.IGNORECASE,
)
# 明确的“学术综述类”标题，避免把综述论文误判为书评
NON_BOOK_REVIEW_RE = re.compile(
    r"\b(?:literature review|systematic review|scoping review|umbrella review|"
    r"review of (?:the )?literature|research review|"
    r"critical review of (?:the )?(?:literature|research))\b",
    re.IGNORECASE,
)
# “Review of 'X' by Y” / “Book Review: X by Y” / “Reviewed work: X, by Y (Year)”
# 等常见格式（尽力而为，解析不到则留空）
REVIEW_OF_RE = re.compile(
    r"(?:review(?:ed work)?(?:\s+of)?|book[- ]review(?:\s+of)?)\s*[:\s—–-]+"
    r"\s*[“\"']?(.+?)[”\"']?\s+by\s+(.+?)\s*$",
    re.IGNORECASE,
)


def is_book_review(w, title):
    """判定 OpenAlex work 是否为书评：优先用类型字段，再结合标题特征，并排除综述类。"""
    if NON_BOOK_REVIEW_RE.search(title):
        return False
    wtype = (w.get("type") or "").lower()
    if wtype == "review":
        return True
    return bool(BOOK_REVIEW_TITLE_RE.search(title))


# ----------------------------------------------------------------------------
# 环境变量（读取项目根目录 .env.local；环境变量优先）
# ----------------------------------------------------------------------------
def load_env():
    env_path = os.path.join(PROJECT_ROOT, ".env.local")
    if os.path.exists(env_path):
        with open(env_path, "r", encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                k, v = line.split("=", 1)
                os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


load_env()
SUPABASE_URL = os.environ.get("NEXT_PUBLIC_SUPABASE_URL", "").rstrip("/")
SERVICE_KEY = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "")
MAILTO = os.environ.get("OPENALEX_MAILTO", "")


def require_config():
    missing = [
        name
        for name, val in [
            ("NEXT_PUBLIC_SUPABASE_URL", SUPABASE_URL),
            ("SUPABASE_SERVICE_ROLE_KEY", SERVICE_KEY),
            ("OPENALEX_MAILTO", MAILTO),
        ]
        if not val
    ]
    if missing:
        sys.exit(f"[FATAL] 缺少环境变量: {', '.join(missing)}（请检查 .env.local）")


# ----------------------------------------------------------------------------
# HTTP 工具（带重试与 polite 延迟）
# ----------------------------------------------------------------------------
SESSION = requests.Session()


def http_get(url, *, headers=None, params=None, retries=3, backoff=2.0):
    last = None
    for attempt in range(retries):
        try:
            r = SESSION.get(url, headers=headers, params=params, timeout=REQUEST_TIMEOUT)
            if r.status_code in (429, 500, 502, 503, 504):
                last = f"HTTP {r.status_code}"
                time.sleep(backoff * (attempt + 1))
                continue
            r.raise_for_status()
            time.sleep(0.2)  # polite
            return r
        except requests.RequestException as e:
            last = str(e)
            time.sleep(backoff * (attempt + 1))
    raise RuntimeError(f"GET 失败 {url}: {last}")


# ----------------------------------------------------------------------------
# Supabase (PostgREST)
# ----------------------------------------------------------------------------
def sb_headers(extra=None):
    h = {
        "apikey": SERVICE_KEY,
        "Authorization": f"Bearer {SERVICE_KEY}",
        "Content-Type": "application/json",
    }
    if extra:
        h.update(extra)
    return h


def sb_get(table, params):
    r = http_get(f"{SUPABASE_URL}/rest/v1/{table}", headers=sb_headers(), params=params)
    return r.json()


def _write_with_retry(method, url, headers, data, retries=5, backoff=2.0):
    """写请求带指数退避重试，抵御偶发 SSL/网络超时。"""
    for attempt in range(retries):
        try:
            r = requests.request(
                method, url, headers=headers, data=data, timeout=REQUEST_TIMEOUT
            )
            if r.status_code in (429, 500, 502, 503, 504):
                time.sleep(backoff * (attempt + 1))
                continue
            return r
        except requests.RequestException as e:
            if attempt == retries - 1:
                print(f"  [WARN] {method} {url} 重试 {retries} 次仍失败: {e}")
                return None
            time.sleep(backoff * (attempt + 1))
    return None


def sb_upsert(table, rows, on_conflict):
    """按 on_conflict 键 UPSERT，分块提交。返回成功行数。"""
    if not rows:
        return 0
    total = 0
    for i in range(0, len(rows), UPSERT_CHUNK):
        chunk = rows[i : i + UPSERT_CHUNK]
        r = _write_with_retry(
            "POST",
            f"{SUPABASE_URL}/rest/v1/{table}?on_conflict={on_conflict}",
            sb_headers({"Prefer": "resolution=merge-duplicates,return=minimal"}),
            json.dumps(chunk),
        )
        if r is None:
            print(f"  [WARN] upsert {table} 第 {i // UPSERT_CHUNK + 1} 块失败，已跳过")
        elif r.status_code not in (200, 201):
            print(f"  [WARN] upsert {table} 失败 HTTP {r.status_code}: {r.text[:300]}")
        else:
            total += len(chunk)
        time.sleep(0.2)
    return total


def sb_patch(table, match_col, match_val, payload):
    r = _write_with_retry(
        "PATCH",
        f"{SUPABASE_URL}/rest/v1/{table}?{match_col}=eq.{match_val}",
        sb_headers({"Prefer": "return=minimal"}),
        json.dumps(payload),
    )
    if r is None:
        print(f"  [WARN] patch {table} 失败（重试耗尽）")
    elif r.status_code not in (200, 204):
        print(f"  [WARN] patch {table} 失败 HTTP {r.status_code}: {r.text[:200]}")


def sb_count(table):
    r = requests.get(
        f"{SUPABASE_URL}/rest/v1/{table}?select=id",
        headers=sb_headers({"Prefer": "count=exact", "Range": "0-0"}),
        timeout=REQUEST_TIMEOUT,
    )
    cr = r.headers.get("Content-Range", "*/?")
    return cr.split("/")[-1]


# ----------------------------------------------------------------------------
# OpenAlex
# ----------------------------------------------------------------------------
# 刊名别名映射（如某刊在 OpenAlex 使用不同语言/名称时在此补充）
JOURNAL_ALIASES = {}


def resolve_source_id(journal):
    """按 ISSN 查 OpenAlex source，比对刊名后返回 source id；失败返回 None。"""
    for issn in [journal.get("issn"), journal.get("eissn")]:
        if not issn:
            continue
        url = f"{OPENALEX_BASE}/sources/issn:{issn}"
        try:
            r = http_get(url, params={"mailto": MAILTO})
        except RuntimeError as e:
            print(f"  [WARN] {journal['name']}: ISSN {issn} 查询失败 {e}")
            continue
        if r.status_code == 404:
            continue
        src = r.json()
        oa_name = (src.get("display_name") or "").strip().lower()
        our_name = journal["name"].strip().lower()
        # 中英文刊名别名（OpenAlex 对中文刊返回中文 display_name）
        aliases = [our_name] + [
            a.lower() for a in JOURNAL_ALIASES.get(journal["name"], [])
        ]
        # 名称宽松比对：任一方包含另一方即视为匹配（处理副标题差异）
        if oa_name and any(
            oa_name in a or a in oa_name for a in aliases
        ):
            return src["id"].rsplit("/", 1)[-1]
        print(
            f"  [WARN] 刊名比对不通过: 本站='{journal['name']}' vs OpenAlex='{src.get('display_name')}' "
            f"(ISSN {issn}) —— 已跳过该 ISSN"
        )
    return None


def openalex_works(source_id, date_from, date_to, limit_pages=0):
    """cursor 分页拉取某刊某时间段全部 works。"""
    cursor = "*"
    page = 0
    while True:
        params = {
            "filter": (
                f"primary_location.source.id:{source_id},"
                f"from_publication_date:{date_from},"
                f"to_publication_date:{date_to},"
                "is_paratext:false,"
                "type:article|review"
            ),
            "per-page": PAGE_SIZE,
            "cursor": cursor,
            "mailto": MAILTO,
        }
        r = http_get(f"{OPENALEX_BASE}/works", params=params)
        data = r.json()
        results = data.get("results", [])
        page += 1
        yield results
        cursor = (data.get("meta") or {}).get("next_cursor")
        if not cursor or not results:
            break
        if limit_pages and page >= limit_pages:
            break


def reconstruct_abstract(inverted):
    """OpenAlex abstract_inverted_index → 纯文本。"""
    if not inverted:
        return None
    positions = {}
    for word, idxs in inverted.items():
        for i in idxs:
            positions[i] = word
    return " ".join(positions[i] for i in sorted(positions)) or None


def parse_reviewed_book(title):
    """从书评标题尽力解析被评书名与作者。解析不到返回 (None, None)。"""
    m = REVIEW_OF_RE.search(title)
    if not m:
        return None, None
    book, authors = m.group(1).strip().rstrip("."), m.group(2).strip().rstrip(".")
    # 过滤明显误匹配（书名为空或过短）
    if len(book) < 3:
        return None, None
    return book[:500], authors[:300]


# 中国学者机构判定：OpenAlex 机构 country_code（ISO 3166-1 alpha-2）
CN_COUNTRY_CODES = {"CN", "HK", "MO"}


def extract_review_meta(w):
    """从 OpenAlex work 提取书评投稿雷达元数据：(volume, issue, is_cn_author)。

    · volume / issue 取自 biblio 对象，空串归一化为 None；
    · 遍历 authorship.institutions[].country_code，任意机构命中 CN/HK/MO 即
      判定含中国学者（is_cn_author=True），否则 False。
    """
    biblio = w.get("biblio") or {}
    volume = biblio.get("volume")
    issue = biblio.get("issue")
    volume = str(volume).strip() if volume is not None else ""
    issue = str(issue).strip() if issue is not None else ""
    is_cn_author = any(
        (inst.get("country_code") or "").strip().upper() in CN_COUNTRY_CODES
        for a in (w.get("authorships") or [])
        for inst in (a.get("institutions") or [])
    )
    return (volume or None), (issue or None), is_cn_author


# ----------------------------------------------------------------------------
# 主流程
# ----------------------------------------------------------------------------
def run(mode, limit_pages=0, only_journals=None, skip_linguist=False):
    require_config()
    today = dt.date.today()
    if mode == "backfill":
        date_from, date_to = BACKFILL_START, today
    else:
        date_from, date_to = today - dt.timedelta(days=DAILY_DAYS), today
    print(f"[INFO] 模式={mode} 时间窗={date_from} ~ {date_to}")

    journals = sb_get("journals", {"select": "*"})
    if only_journals:
        journals = [j for j in journals if j["name"] in only_journals]
    print(f"[INFO] 待抓期刊 {len(journals)} 本")

    articles_buf, reviews_buf = [], []
    total_new = 0

    for j in journals:
        sid = j.get("openalex_source_id")
        if not sid:
            sid = resolve_source_id(j)
            if not sid:
                print(f"[SKIP] {j['name']}: 未能解析 OpenAlex source（检查 ISSN）")
                continue
            sb_patch("journals", "id", j["id"], {"openalex_source_id": sid})
            print(f"[INFO] {j['name']} → source_id {sid}")

        count = 0
        try:
            for works in openalex_works(sid, date_from, date_to, limit_pages):
                for w in works:
                    row, review = map_work(w, j)
                    if row:
                        articles_buf.append(row)
                        count += 1
                    if review:
                        reviews_buf.append(review)
        except RuntimeError as e:
            print(f"[ERROR] {j['name']} 抓取中断: {e}")
        total_new += count
        print(f"  {j['name']}: +{count}")

        # 每刊抓完即 flush，避免长任务中途网络故障导致全部缓冲丢失
        if articles_buf:
            sb_upsert("articles", articles_buf, "unique_key")
            articles_buf.clear()
        if reviews_buf:
            sb_upsert("book_reviews", reviews_buf, "unique_key")
            reviews_buf.clear()

    print(f"[INFO] OpenAlex 合计 {total_new} 篇（UPSERT 去重后可能不增长）")

    if not skip_linguist:
        ll = fetch_linguist_reviews(date_from)
        reviews_buf.extend(ll)

    n_rev = sb_upsert("book_reviews", reviews_buf, "unique_key")
    print(f"[DONE] articles 累计 {total_new} 篇已逐刊提交；book_reviews 本轮提交 {n_rev} 行")


def map_work(w, journal):
    """OpenAlex work → (articles 行, book_reviews 行)，二选一，严格互斥。

    书评（is_book_review 判定为真）只在 book_reviews 表落库，返回 (None, review)；
    普通论文只在 articles 表落库，返回 (row, None)。抓取阶段即完成分流，
    不依赖数据库后置清理。
    """
    title = (w.get("title") or "").strip()
    if not title:
        return None, None

    doi = w.get("doi")
    if doi:
        doi = doi.replace("https://doi.org/", "").replace("http://dx.doi.org/", "")
    openalex_id = (w.get("id") or "").rsplit("/", 1)[-1]
    unique_key = f"doi:{doi}" if doi else f"oa:{openalex_id}"
    if unique_key in ("doi:", "oa:"):
        return None, None

    authors = [
        a.get("author", {}).get("display_name")
        for a in (w.get("authorships") or [])
        if a.get("author", {}).get("display_name")
    ]

    # ── 兜底过滤：期刊简介 / 卷期目录 / 封面版权页等 paratext 与期刊级元数据 ──
    # API filter 已含 is_paratext:false 与 type:article|review，此处再兜底一层：
    # 1) OpenAlex 标记为 paratext；2) 无作者（多为简介、勘误或卷期目录）；
    # 3) 标题为刊名本身，或以「刊名.」/「刊名:」开头（期刊主页记录）。
    journal_name_norm = (journal.get("name") or "").strip().lower()
    title_norm = title.strip().lower()
    if w.get("is_paratext"):
        return None, None
    if not authors:
        return None, None
    if journal_name_norm and (
        title_norm == journal_name_norm
        or title_norm.startswith(f"{journal_name_norm}.")
        or title_norm.startswith(f"{journal_name_norm}:")
    ):
        return None, None

    loc = w.get("primary_location") or {}
    url = loc.get("landing_page_url") or (f"https://doi.org/{doi}" if doi else None)

    # ── 分流：书评优先判定，且不受学科关键词池过滤影响 ──────────────────────
    if is_book_review(w, title):
        book, book_authors = parse_reviewed_book(title)
        volume, issue, is_cn_author = extract_review_meta(w)
        review = {
            "unique_key": f"rev:{unique_key}",
            "source": "journal",
            "review_title": title,
            "reviewed_book_title": book,
            "reviewed_book_authors": book_authors,
            "reviewer": "; ".join(authors) if authors else None,
            "journal_id": journal["id"],
            "doi": doi,
            "url": url,
            "publication_date": w.get("publication_date"),
            "volume": volume,
            "issue": issue,
            "is_cn_author": is_cn_author,
        }
        return None, review

    # ── 普通期刊论文 ────────────────────────────────────────────────────────
    abstract = reconstruct_abstract(w.get("abstract_inverted_index"))
    text_for_match = f"{title} {abstract or ''}"

    matched_prag = bool(PRAG_RE.search(text_for_match))
    matched_trans = bool(TRANS_RE.search(text_for_match))

    base_field = journal["field"]
    fields = set()
    if base_field == "both":
        fields.update(("pragmatics", "translation"))
    else:
        fields.add(base_field)

    if journal.get("needs_keyword_filter"):
        # 宽口径期刊：必须命中本学科关键词池才准入
        own_hit = matched_prag if base_field == "pragmatics" else matched_trans
        if base_field == "both":
            own_hit = matched_prag or matched_trans
        if not own_hit:
            return None, None

    if matched_prag:
        fields.add("pragmatics")
    if matched_trans:
        fields.add("translation")

    oa = w.get("open_access") or {}
    is_oa = bool(oa.get("is_oa"))
    best_oa = w.get("best_oa_location") or {}
    oa_url = (
        best_oa.get("pdf_url")
        or oa.get("oa_url")
        or best_oa.get("landing_page_url")
        or None
    )

    row = {
        "doi": doi,
        "unique_key": unique_key,
        "openalex_id": openalex_id or None,
        "title": title,
        "abstract": abstract,
        "authors": authors,
        "journal_id": journal["id"],
        "publication_date": w.get("publication_date"),
        "fields": sorted(fields),
        "source_type": "openalex",
        "url": url,
        "cited_by_count": w.get("cited_by_count") or 0,
        "is_oa": is_oa,
        "oa_url": oa_url,
     }
    return row, None


# ----------------------------------------------------------------------------
# LINGUIST List 书评 RSS
# ----------------------------------------------------------------------------
def fetch_linguist_reviews(date_from):
    out = []
    xml_text = None
    for feed in LINGUIST_REVIEW_FEEDS:
        try:
            r = http_get(feed, headers={"User-Agent": "PragTransHub/1.0 (+mailto:" + MAILTO + ")"})
            xml_text = r.text
            print(f"[INFO] LINGUIST List RSS 源可用: {feed}")
            break
        except RuntimeError as e:
            print(f"[WARN] LINGUIST List RSS 源不可用 {feed}: {e}")
    if not xml_text:
        print("[WARN] 跳过 LINGUIST List（全部 RSS 源失败）")
        return out

    try:
        root = ET.fromstring(xml_text)
    except ET.ParseError as e:
        print(f"[WARN] RSS 解析失败: {e}")
        return out

    for item in root.iter("item"):
        t = item.findtext("title") or ""
        link = (item.findtext("link") or "").strip()
        pub = item.findtext("pubDate") or ""
        desc = item.findtext("description") or ""

        title = t.strip()
        # 只保留“书评”条目；跳过“AVAILABLE FOR REVIEW”等公告
        if "available for review" in title.lower() or "available for review" in desc.lower():
            continue
        m = re.match(r"^\s*(?:\d+\.\d+,\s*)?Review[s]?\s*:\s*(.+)$", title, re.IGNORECASE)
        if not m:
            continue

        pub_date = parse_date(pub)
        if pub_date and pub_date < date_from.isoformat():
            continue

        # LINGUIST 标题格式（旧）：“Review: 学科标签; 学科标签: Last, First ... (Year)”
        # 不含书名 → reviewed_book_title 留空；作者从 “: ... (Year)” 尾段尽力提取
        body = m.group(1).strip()
        authors = None
        am = re.search(r":\s*([^:()]+?)\s*\(\d{4}\)\s*$", body)
        if am:
            authors = am.group(1).strip()

        out.append(
            {
                "unique_key": f"ll:{link}" if link else f"ll:{title}",
                "source": "linguist_list",
                "review_title": title,
                "reviewed_book_title": None,
                "reviewed_book_authors": authors,
                "reviewer": None,
                "journal_id": None,
                "doi": None,
                "url": link or None,
                "publication_date": pub_date,
                "volume": None,       # LINGUIST List RSS 无 OpenAlex biblio 元数据
                "issue": None,
                "is_cn_author": False,
            }
        )
    print(f"[INFO] LINGUIST List 书评 {len(out)} 条")
    return out


def parse_date(s):
    s = (s or "").strip()
    if not s:
        return None
    try:  # ISO 8601（含时区）
        return dt.datetime.fromisoformat(s.replace("Z", "+00:00")).date().isoformat()
    except ValueError:
        pass
    try:  # RFC 822
        return parsedate_to_datetime(s).date().isoformat()
    except (TypeError, ValueError):
        return None


# ----------------------------------------------------------------------------
def main():
    ap = argparse.ArgumentParser(description="PragTrans Hub 文献抓取")
    ap.add_argument("--mode", choices=["backfill", "daily", "stats"], default="daily")
    ap.add_argument("--limit-pages", type=int, default=0, help="每刊最多翻页数（0=不限）")
    ap.add_argument("--journals", type=str, default="", help="只抓指定刊，逗号分隔（测试用）")
    ap.add_argument("--skip-linguist", action="store_true")
    args = ap.parse_args()

    if args.mode == "stats":
        require_config()
        print(
            f"journals={sb_count('journals')} articles={sb_count('articles')} "
            f"book_reviews={sb_count('book_reviews')}"
        )
        return

    only = [s.strip() for s in args.journals.split(",") if s.strip()] or None
    run(args.mode, limit_pages=args.limit_pages, only_journals=only, skip_linguist=args.skip_linguist)


if __name__ == "__main__":
    main()
