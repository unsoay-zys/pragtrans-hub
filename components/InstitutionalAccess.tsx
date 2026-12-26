"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Landmark, X } from "lucide-react";
import { useI18n, type Lang } from "@/lib/i18n";

export type ProxyMode = "query" | "prefix";

export interface ProxyConfig {
  mode: ProxyMode;
  baseUrl: string;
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
    const u = new URL(targetUrl);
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
        if (parsed?.baseUrl?.trim()) {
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
    if (!cleaned.baseUrl) {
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

  const handleOpen = () => {
    setMode(config?.mode ?? "query");
    setBaseUrl(config?.baseUrl ?? "");
    setOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveConfig({ mode, baseUrl });
    setOpen(false);
  };

  const handleClear = () => {
    clearConfig();
    setBaseUrl("");
    setOpen(false);
  };

  const isActive = Boolean(config?.baseUrl);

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