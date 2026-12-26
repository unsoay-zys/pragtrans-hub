"use client";

import { useMemo, useState } from "react";
import { ChevronDown, ChevronUp, Sparkles } from "lucide-react";
import type { Article, Field } from "@/lib/types";
import { useI18n, type DictKey } from "@/lib/i18n";
import { FIELD_THEME } from "@/lib/theme";

export type TrendRange = "30d" | "90d" | "all";

export interface KeywordTerm {
  phrase: string;
  /** 加权词频：标题权重 2、摘要权重 1 */
  weight: number;
  /** 出现篇数（按文献去重） */
  count: number;
  /** 展示字号（px） */
  size: number;
  /** 深浅层次 0–1 */
  depth: number;
}

const MAX_TERMS = 24;
const PHRASE_SLOTS = 18;
const UNIGRAM_SLOTS = 6;
const TITLE_WEIGHT = 2;
const ABSTRACT_WEIGHT = 1;
const PHRASE_BOOST = 1.35;

const RANGE_OPTIONS: { value: TrendRange; key: DictKey }[] = [
  { value: "30d", key: "cloud.range30" },
  { value: "90d", key: "cloud.range90" },
  { value: "all", key: "cloud.rangeAll" },
];

/** 学科强调色（深色端，用于按词频深浅插值） */
const DEEP_HEX: Record<Field, string> = {
  pragmatics: "#365E59",
  translation: "#92563F",
  both: "#49647D",
};

/** 英文通用停用词 + 数字序数词 + 引用 / 出版物套话 + 摘要高频动词：既不作候选，也作为 n-gram 截断边界 */
const STOPWORDS = new Set(
  `
  a about above across after again against all almost along already also although always am among amongst an and another any
  anyone anything are around as at be became because become becomes been before being below beside besides between beyond
  both but by can cannot could did do does doing done down due during each either else enough etc even ever every everyone
  everything few for former from further get gets given had has have having he her here hers herself him himself his how
  however i if in indeed into is it its itself just keep kept last latter least less let like likely made make makes many
  may me might more moreover most mostly much must my myself near need neither never nevertheless next no nor not now of off
  often on once one only onto or other others otherwise our ours ourselves out over own per perhaps plus prior quite rather
  really regarding same see seem seems several shall she should since so some someone something sometimes still such than
  that the their theirs them themselves then there thereafter thereby therefore therein these they this those though through
  throughout thus to together too toward towards two under unless unlike until up upon us usually very via was way we well
  were what whatever when where whereas whereby whether which while who whoever whole whom whose why will with within without
  would yet you your yours yourself don't doesn't didn't isn't aren't wasn't weren't can't couldn't won't wouldn't shouldn't
  it's that's there's here's we're they're i'm you're he's she's let's
  one two three four five six seven eight nine ten first second third several many various different multiple other another
  both each more most some such
  et al etal special issue review book volume chapter section author authors findings demonstrate demonstrates show shows
  reveal reveals examine examines explore explores investigate investigates suggest suggests highlight highlights focus
  focuses discuss discusses present presents provide provides draw drawing argue argues propose proposes contribute
  contributes implications framework context contexts process processes practice practices level levels way ways form forms
  type types part parts term terms use uses used using
  `
    .split(/\s+/)
    .filter(Boolean)
);

/** 学术 / 学科泛词：不作独立单词候选；n-gram 中至少需含一个非泛词，避免泛词组合霸屏 */
const GENERIC_WORDS = new Set(
  `translation translations translating translated translate translates translator translators interpreting interpreter interpreters
   pragmatics pragmatic
   study studies studied paper papers research researcher researchers analysis analyses article articles
   based useful approach approaches data results result finding
   new case cases perspective perspectives role roles
   method methods methodology methodologies framework frameworks model models theory theories
   literature review reviews book books journal journals chapter chapters volume issue author authors
   work works example examples evidence implication implications discussion conclusion conclusions introduction background
   aim aims objective objectives purpose question questions topic topics context contexts process processes practice practices
   participant participants
   strategy strategies qualitative quantitative thematic empirical theoretical conceptual comparative descriptive exploratory systematic diverse linguistic critical
   important significant significantly different difference differences similar particular particularly specific specifically
   general generally main major key high higher low lower large small good better best
   present presents presented provide provides provided show shows showed shown suggest suggests suggested
   propose proposed proposes examine examines examined explore explores explored investigate investigates investigated
   consider considered discuss discussed describe described report reported compare compared identify identified
   indicate indicates indicated reveal reveals revealed argue argues argued claim claims emphasize highlight highlights
   focus focuses focused offer offers involve involves include includes including included require requires required
   allow allows lead leads remain remains exist exists occur occurs`
    .split(/\s+/)
    .filter(Boolean)
);

/** 仅作独立单词时过滤：过宽的泛词（仍允许作为 2–3 词专业短语的一部分，如 critical discourse analysis） */
const WEAK_UNIGRAMS = new Set([
  ...Array.from(GENERIC_WORDS),
  ...`
  discourse discourses interaction interactions communication communications speech speeches
  language languages corpus corpora text texts chinese english social political cultural historical critical
  french german spanish russian japanese arabic korean linguistic literary media cognitive pattern patterns
  `
    .split(/\s+/)
    .filter(Boolean),
]);

/** 黑名单短语：命中即丢弃 */
const BLACKLIST_PHRASES = new Set([
  "et al",
  "special issue",
  "case study",
  "case studies",
  "findings demonstrate",
  "results show",
  "previous research",
  "present study",
  "current study",
  "future research",
  "future studies",
]);

/** 允许保留的 2 字符缩写（白名单放行，不受「纯字母长度 ≥ 3」限制） */
const SHORT_WHITELIST = new Set(["ai", "l2", "mt", "ca", "da"]);

function normalizeToken(raw: string): string {
  return raw.replace(/'s$/, "").replace(/^['-]+|['-]+$/g, "");
}

/** 切分为内容词块：标点与停用词处截断，后续仅在块内生成 2–3 词短语 */
function splitChunks(text: string): string[][] {
  // 合并括号前后缀粘连词：(im)politeness → impoliteness、(non)verbal → nonverbal
  const normalized = text
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/\(([a-z]+)\)(?=[a-z])/g, "$1");
  // 保留数字用于识别纯数字 / 白名单缩写（l2 等），随后统一清洗
  const rawTokens = normalized.split(/[^a-z0-9'-]+/);
  const chunks: string[][] = [];
  let current: string[] = [];
  const flush = () => {
    if (current.length > 0) {
      chunks.push(current);
      current = [];
    }
  };
  for (const raw of rawTokens) {
    const token = normalizeToken(raw);
    // 清洗规则：放行白名单缩写；其余须为非数字、长度 ≥ 3（短词与纯数字一律丢弃）
    const allowed =
      SHORT_WHITELIST.has(token) ||
      (token.length >= 3 && !/\d/.test(token));
    if (!allowed || STOPWORDS.has(token)) {
      flush();
      continue;
    }
    current.push(token);
  }
  flush();
  return chunks;
}

function addTextContributions(
  text: string,
  weight: number,
  articleId: string,
  weights: Map<string, number>,
  docs: Map<string, Set<string>>
) {
  const bump = (tokens: string[]) => {
    const phrase = tokens.join(" ");
    if (BLACKLIST_PHRASES.has(phrase)) return;
    // 至少包含一个非泛词实义词，过滤 "translation studies" 这类全泛词组合
    if (!tokens.some((tk) => !GENERIC_WORDS.has(tk))) return;
    weights.set(phrase, (weights.get(phrase) ?? 0) + weight);
    let set = docs.get(phrase);
    if (!set) {
      set = new Set<string>();
      docs.set(phrase, set);
    }
    set.add(articleId);
  };

  for (const chunk of splitChunks(text)) {
    // 辅助单词：非泛词；白名单缩写放行，其余长度 ≥ 3
    for (const token of chunk) {
      const shortOk = SHORT_WHITELIST.has(token) || token.length >= 3;
      if (shortOk && !WEAK_UNIGRAMS.has(token)) {
        bump([token]);
      }
    }
    // 优先短语：bi-gram / tri-gram
    for (let i = 0; i < chunk.length - 1; i++) {
      bump([chunk[i], chunk[i + 1]]);
    }
    for (let i = 0; i < chunk.length - 2; i++) {
      bump([chunk[i], chunk[i + 1], chunk[i + 2]]);
    }
  }
}

function cutoffDate(range: TrendRange): string | null {
  if (range === "all") return null;
  const days = range === "30d" ? 30 : 90;
  return new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
}

interface RankedTerm {
  phrase: string;
  weight: number;
  n: number;
  score: number;
  count: number;
}

/** 判断 short 是否为 long 的连续子短语 */
function isSubPhrase(shortTokens: string[], longTokens: string[]): boolean {
  if (shortTokens.length >= longTokens.length) return false;
  for (let i = 0; i <= longTokens.length - shortTokens.length; i++) {
    let match = true;
    for (let j = 0; j < shortTokens.length; j++) {
      if (longTokens[i + j] !== shortTokens[j]) {
        match = false;
        break;
      }
    }
    if (match) return true;
  }
  return false;
}

/** 子短语独立出现篇数低于该阈值时，被更长的已入选短语折叠 */
const MIN_INDEPENDENT_COUNT = 3;

/** 前端统计：加权词频 + 文献篇数，短语优先、单词补充，取前 24 个 */
function computeKeywords(articles: Article[], range: TrendRange): KeywordTerm[] {
  const cutoff = cutoffDate(range);
  const weights = new Map<string, number>();
  const docs = new Map<string, Set<string>>();

  for (const a of articles) {
    if (cutoff && (!a.publication_date || a.publication_date.slice(0, 10) < cutoff)) {
      continue;
    }
    if (a.title) {
      addTextContributions(a.title, TITLE_WEIGHT, a.id, weights, docs);
    }
    if (a.abstract) {
      addTextContributions(a.abstract, ABSTRACT_WEIGHT, a.id, weights, docs);
    }
  }

  const ranked: RankedTerm[] = Array.from(weights.entries())
    .map(([phrase, weight]) => {
      const n = phrase.split(" ").length;
      return {
        phrase,
        weight,
        n,
        score: weight * (n >= 2 ? PHRASE_BOOST : 1),
        count: docs.get(phrase)?.size ?? 0,
      };
    })
    .sort(
      (x, y) =>
        y.score - x.score || y.count - x.count || x.phrase.localeCompare(y.phrase)
    );

  // 出现篇数 ≥ 2 的候选足够多时，略去仅出现 1 篇的长尾噪声
  const frequent = ranked.filter((x) => x.count >= 2);
  const pool = frequent.length >= 12 ? frequent : ranked;
  const phrases = pool.filter((x) => x.n >= 2);
  const unigrams = pool.filter((x) => x.n === 1);

  // 短语优先占位，单词仅作辅助补充（最多 6 个）；长短语与单词超出部分用于折叠后回补
  const candidates: RankedTerm[] = [
    ...phrases.slice(0, PHRASE_SLOTS),
    ...unigrams.slice(0, UNIGRAM_SLOTS),
    ...phrases.slice(PHRASE_SLOTS),
    ...unigrams.slice(UNIGRAM_SLOTS),
  ];

  // 子短语去重：长短语入选后，若短短语扣除被长短语覆盖的篇数后独立篇数不足 3，则折叠掉较短者
  const selected: RankedTerm[] = [];
  for (const cand of candidates) {
    if (selected.length >= MAX_TERMS) break;
    const candTokens = cand.phrase.split(" ");
    const suppressedByLonger = selected.some(
      (kept) =>
        kept.n > cand.n &&
        isSubPhrase(candTokens, kept.phrase.split(" ")) &&
        cand.count - kept.count < MIN_INDEPENDENT_COUNT
    );
    if (suppressedByLonger) continue;
    // 本候选更长时，折叠已被它覆盖且独立篇数不足的已入选短短语
    for (let i = selected.length - 1; i >= 0; i--) {
      const short = selected[i];
      if (
        short.n < cand.n &&
        isSubPhrase(short.phrase.split(" "), candTokens) &&
        short.count - cand.count < MIN_INDEPENDENT_COUNT
      ) {
        selected.splice(i, 1);
      }
    }
    selected.push(cand);
  }

  const finalTerms = selected.sort(
    (x, y) =>
      y.score - x.score || y.count - x.count || x.phrase.localeCompare(y.phrase)
  );
  if (finalTerms.length === 0) return [];

  const maxScore = finalTerms[0].score;
  const minScore = finalTerms[finalTerms.length - 1].score;
  const maxSqrt = Math.sqrt(maxScore);
  const minSqrt = Math.sqrt(minScore);

  return finalTerms.map((item) => {
    const ratio =
      maxSqrt > minSqrt
        ? (Math.sqrt(item.score) - minSqrt) / (maxSqrt - minSqrt)
        : 0.5;
    const depth = Math.min(1, Math.max(0, ratio));
    return {
      phrase: item.phrase,
      weight: item.weight,
      count: item.count,
      size: Math.round(12 + depth * 7), // 12–19px 轻微层次
      depth,
    };
  });
}

function mixHex(from: string, to: string, t: number): string {
  const a = [1, 3, 5].map((i) => parseInt(from.slice(i, i + 2), 16));
  const b = [1, 3, 5].map((i) => parseInt(to.slice(i, i + 2), 16));
  const clamped = Math.min(1, Math.max(0, t));
  const c = a.map((v, i) => Math.round(v + (b[i] - v) * clamped));
  return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

interface KeywordCloudProps {
  articles: Article[];
  field: Field;
  activePhrase: string | null;
  onSelect: (phrase: string) => void;
}

/** 高频研究热点 / 短语云：客户端统计，点击热词联动筛选下方文献 */
export function KeywordCloud({
  articles,
  field,
  activePhrase,
  onSelect,
}: KeywordCloudProps) {
  const { t } = useI18n();
  const [range, setRange] = useState<TrendRange>("all");
  const [expanded, setExpanded] = useState(false);
  const th = FIELD_THEME[field];
  const deepHex = DEEP_HEX[field];
  const terms = useMemo(() => computeKeywords(articles, range), [articles, range]);

  const handleRangeChange = (next: TrendRange) => {
    if (next === range) return;
    setRange(next);
    // 切换时间范围时清空已选热词筛选（父级对同一词组再次选择即为取消）
    if (activePhrase) onSelect(activePhrase);
  };

  return (
    <section className="mb-4 rounded-lg border border-hairline bg-surface">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-4 pb-2.5 pt-3.5">
        <div className="flex min-w-0 items-center gap-2">
          <Sparkles className={`h-4 w-4 shrink-0 ${th.accent}`} aria-hidden />
          <div className="min-w-0">
            <h2 className="text-[15px] font-bold leading-tight text-ink">
              {t("cloud.title")}
            </h2>
            <p className="mt-0.5 text-[12px] leading-tight text-muted">
              {t("cloud.subtitle")}
            </p>
          </div>
        </div>

        <div className="ml-auto flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label={t("cloud.rangeAria")}
            className="flex items-center rounded-full border border-hairline bg-paper p-0.5"
          >
            {RANGE_OPTIONS.map((opt) => {
              const active = range === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleRangeChange(opt.value)}
                  aria-pressed={active}
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${
                    active
                      ? `bg-surface shadow-sm ${th.deep}`
                      : "text-muted hover:text-ink"
                  }`}
                >
                  {t(opt.key)}
                </button>
              );
            })}
          </div>
          {terms.length > 0 && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              aria-expanded={expanded}
              className="inline-flex items-center gap-1 rounded-full border border-hairline bg-white px-2.5 py-0.5 text-[11px] font-semibold text-muted transition-colors hover:border-[#66717B]/50 hover:text-ink"
            >
              {expanded ? (
                <>
                  <ChevronUp className="h-3 w-3" aria-hidden />
                  {t("cloud.collapse")}
                </>
              ) : (
                <>
                  <ChevronDown className="h-3 w-3" aria-hidden />
                  {t("cloud.expand")}
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {terms.length === 0 ? (
        <p className="px-4 pb-3.5 text-[12px] text-muted">{t("cloud.empty")}</p>
      ) : (
        <>
          <div
            className={`relative ${
              expanded ? "" : "max-h-[72px] overflow-hidden"
            }`}
          >
            <div className="flex flex-wrap items-center gap-1.5 px-4 pb-3">
              {terms.map((term) => {
                const active = activePhrase?.toLowerCase() === term.phrase;
                const color = mixHex("#66717B", deepHex, 0.35 + term.depth * 0.65);
                return (
                  <button
                    key={term.phrase}
                    type="button"
                    onClick={() => onSelect(term.phrase)}
                    aria-pressed={active}
                    title={`${term.phrase} · ${term.count} ${t("cloud.papers")}`}
                    style={
                      active
                        ? { fontSize: `${term.size}px` }
                        : { fontSize: `${term.size}px`, color }
                    }
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-medium leading-none transition-colors ${
                      active
                        ? `border-transparent font-semibold ${th.soft} ${th.deep}`
                        : "border-hairline bg-white hover:border-[#66717B]/40 hover:bg-paper"
                    }`}
                  >
                    <span>{term.phrase}</span>
                    <span
                      className={`font-mono text-[10px] ${
                        active ? "opacity-75" : "text-muted"
                      }`}
                    >
                      ({term.count})
                    </span>
                  </button>
                );
              })}
            </div>
            {!expanded && (
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-7 bg-gradient-to-t from-white to-transparent"
                aria-hidden
              />
            )}
          </div>
          <div className="border-t border-hairline px-4 py-1.5 text-[11px] text-muted">
            {t("cloud.hint")}
          </div>
        </>
      )}
    </section>
  );
}
