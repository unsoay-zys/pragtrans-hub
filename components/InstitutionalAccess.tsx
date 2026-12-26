"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Landmark, X } from "lucide-react";
import { useI18n, type Lang } from "@/lib/i18n";
import { supabase } from "@/lib/supabase";

export type ProxyMode = "query" | "prefix";

export interface ProxyConfig {
  mode: ProxyMode;
  baseUrl: string;
  /** 本校已购期刊 id 清单；undefined = 未配置清单（默认全部显示代理按钮） */
  subscribedJournalIds?: string[];
}

export type SubscriptionStatus = "subscribed" | "unsubscribed" | "unset";

/** 三态订阅判断：未配置清单 → "unset"（不限）；已配置 → 在清单内 / 不在清单内 */
export function getSubscriptionStatus(
  journalId: string | null | undefined,
  config: ProxyConfig | null | undefined
): SubscriptionStatus {
  const list = config?.subscribedJournalIds;
  if (!Array.isArray(list)) return "unset";
  return journalId && list.includes(journalId) ? "subscribed" : "unsubscribed";
}

interface JournalOption {
  id: string;
  name: string;
  publisher: string | null;
  tier: string;
}

const STORAGE_KEY = "pragtrans_institutional_proxy";
const SYNC_EVENT = "pragtrans-proxy-updated";

function pick(lang: Lang, zh: string, en: string) {
  if (lang === "zh") return zh;
  if (lang === "en") return en;
  return `${zh} / ${en}`;
}

export function buildProxyUrl(
  targetUrl: string,
  config: ProxyConfig | null
): string | null {
  if (!config || !config.baseUrl.trim() || !targetUrl) return null;
  const base = config.baseUrl.trim();

  if (config.mode === "prefix") {
    return `${base}${targetUrl}`;
  }

  try {
    // Taylor & Francis：query 模式绕过代理，直连官网全文页
    const taylorFrancisDoi = targetUrl.match(/\b(10\.1080\/[^\s?#]+)/i);
    if (taylorFrancisDoi) {
      return `https://www.tandfonline.com/doi/full/${taylorFrancisDoi[1]}`;
    }

    // 出版社直连规则（仅 query 模式），避免重定向丢失 DOI 路径：
    // - Sage → cnpereading 镜像
    // - John Benjamins → jbe-platform 直连路径
    let effectiveUrl = targetUrl;
    const sageDoi = targetUrl.match(/\b(10\.1177\/[^\s?#]+)/i);
    const benjaminsDoi = targetUrl.match(/\b(10\.1075\/[^\s?#]+)/i);
    if (sageDoi) {
      effectiveUrl = `https://sage.cnpereading.com/doi/${sageDoi[1]}`;
    } else if (benjaminsDoi) {
      effectiveUrl = `https://www.jbe-platform.com/content/journals/${benjaminsDoi[1]}`;
    }

    const u = new URL(effectiveUrl);
    const proxyOrigin = base.replace(/\/+$/, "");
    const proto = u.protocol.replace(":", "") || "https";
    const sep = u.search ? "&" : "?";
    return `${proxyOrigin}${u.pathname}${u.search}${sep}__proto__=${proto}&__host__=${u.host}${u.hash}`;
  } catch {
    return null;
  }
}

export function useInstitutionalProxy() {
  const [config, setConfig] = useState<ProxyConfig | null>(null);

  useEffect(() => {
    const load = () => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) {
          setConfig(null);
          return;
        }
        const parsed = JSON.parse(raw) as ProxyConfig;
        if (
          parsed?.baseUrl?.trim() ||
          Array.isArray(parsed?.subscribedJournalIds)
        ) {
          setConfig(parsed);
        } else {
          setConfig(null);
        }
      } catch {
        setConfig(null);
      }
    };

    load();
    window.addEventListener(SYNC_EVENT, load);
    window.addEventListener("storage", load);
    return () => {
      window.removeEventListener(SYNC_EVENT, load);
      window.removeEventListener("storage", load);
    };
  }, []);

  const saveConfig = (next: ProxyConfig) => {
    const cleaned: ProxyConfig = {
      mode: next.mode,
      baseUrl: next.baseUrl.trim(),
    };
    if (Array.isArray(next.subscribedJournalIds)) {
      cleaned.subscribedJournalIds = Array.from(new Set(next.subscribedJournalIds));
    }
    if (!cleaned.baseUrl && !cleaned.subscribedJournalIds) {
      clearConfig();
      return;
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cleaned));
    setConfig(cleaned);
    window.dispatchEvent(new Event(SYNC_EVENT));
  };

  const clearConfig = () => {
    localStorage.removeItem(STORAGE_KEY);
    setConfig(null);
    window.dispatchEvent(new Event(SYNC_EVENT));
  };

  return { config, saveConfig, clearConfig };
}

export function InstitutionalAccessButton() {
  const { lang } = useI18n();
  const { config, saveConfig, clearConfig } = useInstitutionalProxy();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<ProxyMode>("query");
  const [baseUrl, setBaseUrl] = useState("");
  const [journals, setJournals] = useState<JournalOption[]>([]);
  const [journalsLoading, setJournalsLoading] = useState(false);
  const [selectedJournals, setSelectedJournals] = useState<string[] | undefined>(
    undefined
  );

  // 弹窗打开时拉取期刊清单（id, name, publisher, tier，按刊名升序）
  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    (async () => {
      setJournalsLoading(true);
      const { data } = await supabase
        .from("journals")
        .select("id, name, publisher, tier")
        .order("name", { ascending: true });
      if (cancelled) return;
      setJournals((data ?? []) as JournalOption[]);
      setJournalsLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [open]);

  const handleOpen = () => {
    setMode(config?.mode ?? "query");
    setBaseUrl(config?.baseUrl ?? "");
    setSelectedJournals(
      Array.isArray(config?.subscribedJournalIds)
        ? [...config.subscribedJournalIds]
        : undefined
    );
    setOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveConfig({
      mode,
      baseUrl,
      subscribedJournalIds: selectedJournals,
    });
    setOpen(false);
  };

  const handleClear = () => {
    clearConfig();
    setBaseUrl("");
    setSelectedJournals(undefined);
    setOpen(false);
  };

  const toggleJournal = (id: string) => {
    setSelectedJournals((prev) => {
      if (!Array.isArray(prev)) return [id];
      return prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
    });
  };

  const selectAllJournals = () => {
    setSelectedJournals(journals.map((j) => j.id));
  };

  const clearJournalSelection = () => {
    setSelectedJournals([]);
  };

  const isActive =
    Boolean(config?.baseUrl) || Array.isArray(config?.subscribedJournalIds);

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        title={pick(lang, "配置高校图书馆机构访问", "Configure Institutional Access")}
        className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-sm border px-2 py-1 text-xs font-medium transition-colors ${
          isActive
            ? "border-[#527C78] bg-[#E7EFEB]/60 text-[#365E59]"
            : "border-hairline text-muted hover:border-ink/40 hover:text-ink"
        }`}
      >
        <Landmark className="h-3.5 w-3.5" aria-hidden />
        <span>
          {lang === "en" ? "Access" : lang === "zh" ? "机构访问" : "机构 / Access"}
        </span>
        {isActive && (
          <span className="h-1.5 w-1.5 rounded-full bg-[#527C78]" aria-hidden />
        )}
      </button>

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/30 p-4 backdrop-blur-[2px]"
            onClick={() => setOpen(false)}
          >
            <div
              className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-lg border border-[#E5E4DE] bg-[#F5F3ED] p-5 shadow-lg"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-center justify-between border-b border-[#E5E4DE] pb-3">
                <div className="flex items-center gap-2 text-ink">
                  <Landmark className="h-4 w-4 text-[#527C78]" aria-hidden />
                  <h2 className="text-[15px] font-semibold">
                    {pick(lang, "机构全文访问", "Institutional Access")}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded p-1 text-muted hover:text-ink"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-4">
                {/* 代理模式选择 */}
                <div className="space-y-2">
                  <label className="block text-xs font-semibold uppercase tracking-wide text-muted">
                    {pick(lang, "代理模式", "Proxy Mode")}
                  </label>
                  <div className="grid grid-cols-1 gap-2">
                    <label
                      className={`flex cursor-pointer items-start gap-2.5 rounded-md border p-2.5 text-sm transition-colors ${
                        mode === "query"
                          ? "border-[#527C78] bg-white"
                          : "border-[#E5E4DE] bg-white/50 hover:bg-white"
                      }`}
                    >
                      <input
                        type="radio"
                        name="proxyMode"
                        value="query"
                        checked={mode === "query"}
                        onChange={() => setMode("query")}
                        className="mt-1 accent-[#527C78]"
                      />
                      <div>
                        <div className="font-medium text-ink">
                          {pick(lang, "Query 参数代理（如东北师大 eproxy）", "Query Param Proxy (e.g. eproxy)")}
                        </div>
                        <div className="mt-0.5 font-mono text-[11px] text-muted">
                          https://eproxy.library.nenu.edu.cn
                        </div>
                      </div>
                    </label>

                    <label
                      className={`flex cursor-pointer items-start gap-2.5 rounded-md border p-2.5 text-sm transition-colors ${
                        mode === "prefix"
                          ? "border-[#527C78] bg-white"
                          : "border-[#E5E4DE] bg-white/50 hover:bg-white"
                      }`}
                    >
                      <input
                        type="radio"
                        name="proxyMode"
                        value="prefix"
                        checked={mode === "prefix"}
                        onChange={() => setMode("prefix")}
                        className="mt-1 accent-[#527C78]"
                      />
                      <div>
                        <div className="font-medium text-ink">
                          {pick(lang, "标准前缀代理（EZproxy 等）", "Prefix Proxy (EZproxy, etc.)")}
                        </div>
                        <div className="mt-0.5 font-mono text-[11px] text-muted">
                          https://ezproxy.xxx.edu/login?url=
                        </div>
                      </div>
                    </label>
                  </div>
                </div>

                {/* 代理地址输入框 */}
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-muted">
                    {mode === "query"
                      ? pick(lang, "代理域名", "Proxy Origin")
                      : pick(lang, "代理前缀 URL", "Proxy Prefix URL")}
                  </label>
                  <input
                    type="url"
                    value={baseUrl}
                    onChange={(e) => setBaseUrl(e.target.value)}
                    placeholder={
                      mode === "query"
                        ? "https://eproxy.library.nenu.edu.cn"
                        : "https://ezproxy.xxx.edu/login?url="
                    }
                    className="w-full rounded-md border border-[#E5E4DE] bg-white px-3 py-2 font-mono text-xs text-ink outline-none focus:border-[#527C78]"
                  />
                </div>

                {/* 本校已购期刊（可选） */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <label className="block text-xs font-semibold uppercase tracking-wide text-muted">
                      {pick(lang, "本校已购期刊（可选）", "Subscribed Journals (Optional)")}
                    </label>
                    <div className="flex items-center gap-1 text-[11px] font-medium">
                      <button
                        type="button"
                        onClick={selectAllJournals}
                        disabled={journals.length === 0}
                        className="rounded border border-[#E5E4DE] bg-white px-1.5 py-0.5 text-muted transition-colors hover:border-[#527C78] hover:text-[#365E59] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {pick(lang, "全选", "Select all")}
                      </button>
                      <button
                        type="button"
                        onClick={clearJournalSelection}
                        className="rounded border border-[#E5E4DE] bg-white px-1.5 py-0.5 text-muted transition-colors hover:border-[#92563F] hover:text-[#92563F]"
                      >
                        {pick(lang, "清空", "Clear")}
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedJournals(undefined)}
                        className={`rounded border px-1.5 py-0.5 transition-colors ${
                          selectedJournals === undefined
                            ? "border-[#527C78] bg-[#E7EFEB] text-[#365E59]"
                            : "border-[#E5E4DE] bg-white text-muted hover:border-[#527C78] hover:text-[#365E59]"
                        }`}
                      >
                        {pick(lang, "不限", "Unlimited")}
                      </button>
                    </div>
                  </div>
                  <p className="text-[11px] leading-relaxed text-muted">
                    {pick(
                      lang,
                      "勾选本校已购期刊后，未勾选期刊的文献卡片将标注「未订阅」并隐藏机构全文按钮；选「不限」则全部期刊都显示代理按钮。",
                      "Tick the journals your library subscribes to. Articles from unticked journals will be marked \"No Access\" and hide the proxy button. Choose \"Unlimited\" to show the proxy button for all journals."
                    )}
                  </p>
                  <div className="max-h-44 overflow-y-auto rounded-md border border-[#E5E4DE] bg-white">
                    {journalsLoading ? (
                      <div className="px-2.5 py-3 text-xs text-muted">
                        {pick(lang, "加载期刊清单中…", "Loading journals…")}
                      </div>
                    ) : journals.length === 0 ? (
                      <div className="px-2.5 py-3 text-xs text-muted">
                        {pick(lang, "暂无期刊数据", "No journals available")}
                      </div>
                    ) : (
                      journals.map((j) => {
                        const checked = selectedJournals?.includes(j.id) ?? false;
                        return (
                          <label
                            key={j.id}
                            className="flex cursor-pointer items-center gap-2 border-b border-[#F0EFEA] px-2.5 py-1.5 text-xs last:border-b-0 hover:bg-[#F5F3ED]"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleJournal(j.id)}
                              className="h-3.5 w-3.5 shrink-0 accent-[#527C78]"
                            />
                            <span className={`min-w-0 flex-1 truncate ${checked ? "font-semibold text-[#365E59]" : "text-ink"}`}>
                              {j.name}
                            </span>
                            {j.publisher && (
                              <span className="hidden shrink-0 truncate text-[10px] text-muted sm:inline sm:max-w-[90px]">
                                {j.publisher}
                              </span>
                            )}
                            <span className="shrink-0 rounded bg-[#F5F3ED] px-1 py-0.5 font-mono text-[10px] text-muted">
                              {j.tier}
                            </span>
                          </label>
                        );
                      })
                    )}
                  </div>
                  <div className="text-[11px] text-muted">
                    {selectedJournals === undefined
                      ? pick(lang, "当前：不限（全部期刊均显示代理按钮）", "Current: Unlimited (proxy button shown for all journals)")
                      : pick(
                          lang,
                          `当前：已选 ${selectedJournals.length} / ${journals.length} 本`,
                          `Current: ${selectedJournals.length} of ${journals.length} selected`
                        )}
                  </div>
                </div>

                <p className="text-xs leading-relaxed text-muted">
                  {pick(
                    lang,
                    "配置仅保存在当前浏览器本地，配置后文献卡片将显示「机构全文 ↗」直达按钮。",
                    "Saved locally in this browser only. Article cards will show a \"Full Text (Proxy) ↗\" button once configured."
                  )}
                </p>

                <div className="flex items-center justify-end gap-2 border-t border-[#E5E4DE] pt-3">
                  {isActive && (
                    <button
                      type="button"
                      onClick={handleClear}
                      className="mr-auto rounded-md border border-[#E5E4DE] bg-white px-3 py-1.5 text-xs font-medium text-[#92563F] hover:border-[#92563F]"
                    >
                      {pick(lang, "清除配置", "Clear")}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="rounded-md border border-[#E5E4DE] bg-white px-3 py-1.5 text-xs font-medium text-muted hover:text-ink"
                  >
                    {pick(lang, "取消", "Cancel")}
                  </button>
                  <button
                    type="submit"
                    className="rounded-md bg-[#527C78] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#365E59]"
                  >
                    {pick(lang, "保存配置", "Save")}
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}