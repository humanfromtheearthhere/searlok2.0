import React, { useState, useRef, useEffect } from "react";
import {
  Search,
  Sparkles,
  X,
  Clock,
  TrendingUp,
  ChevronRight,
  ChevronDown,
  Compass,
  CloudFog,
  ArrowUpRight,
  Calendar,
  Flame,
  Globe,
  RefreshCw,
  ExternalLink,
  Newspaper,
  Video,
  ShoppingBag,
  BookOpen,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Trash2,
  RotateCcw,
} from "lucide-react";
import { NiguroLogo, PUNTE_LOGO_SRC } from "./NiguroLogo";
import {
  COPY,
  LangCode,
  CityWeather,
  NEPSE_DATA,
  QUICK_RATES,
  TrendingSearchItem,
} from "../data/niguroData";
import {
  performLiveSearch,
  LiveSearchPayload as ServiceSearchPayload,
} from "../services/liveServices";
import { useLiveNepalCalendar } from "../utils/nepaliCalendar";

type SearchTab = "All" | "News" | "Videos" | "Facts" | "Shopping" | "Nepal";

interface WebResult {
  title: string;
  url: string;
  displayUrl: string;
  source: string;
  snippet: string;
  date?: string;
  category?: string;
  verified?: boolean;
}

interface TopStory {
  title: string;
  source: string;
  timeAgo?: string;
  url: string;
  snippet?: string;
}

interface PeopleAlsoAskItem {
  question: string;
  answer: string;
}

interface KnowledgePanel {
  title: string;
  subtitle?: string;
  description: string;
  facts?: Array<{ label: string; value: string }>;
  officialUrl?: string;
  image?: string;
}

interface GroundedSource {
  title: string;
  url: string;
  domain: string;
  snippet?: string;
}

interface LiveSearchPayload {
  query: string;
  tab: SearchTab;
  directAnswer: string;
  knowledgePanel: KnowledgePanel | null;
  webResults: WebResult[];
  topStories: TopStory[];
  peopleAlsoAsk: PeopleAlsoAskItem[];
  relatedSearches: string[];
  groundedSources: GroundedSource[];
  webSearchQueries: string[];
}

interface SearchHomeProps {
  lang: LangCode;
  activeQuery: string;
  onSearchSubmit: (q: string) => void;
  onClearSearch: () => void;
  onGoDiscover: () => void;
  onOpenBhotu: (q?: string) => void;
  onOpenTool: (tool: string) => void;
  selectedCity: CityWeather;
  recentSearches: string[];
  onClearRecent: () => void;
  onRemoveRecent: (q: string) => void;
  nepalTrends: TrendingSearchItem[];
  globalTrends: TrendingSearchItem[];
  trendsUpdatedAt: string;
  trendsLoading: boolean;
  onRefreshTrends: () => void;
  dismissedTrends: string[];
  onDismissTrend: (q: string) => void;
  onRestoreTrends: () => void;
}

const SEARCH_TABS: Array<{ id: SearchTab; label: string; Icon: React.FC<{ className?: string }> }> = [
  { id: "All", label: "All", Icon: Search },
  { id: "News", label: "News", Icon: Newspaper },
  { id: "Videos", label: "Videos", Icon: Video },
  { id: "Facts", label: "Wiki & Facts", Icon: BookOpen },
  { id: "Shopping", label: "Shopping", Icon: ShoppingBag },
  { id: "Nepal", label: "Nepal", Icon: MapPin },
];

function getFaviconUrl(domainOrUrl: string): string {
  const clean = domainOrUrl
    .replace(/^https?:\/\//i, "")
    .replace(/^www\./i, "")
    .split("/")[0]
    .trim();
  if (!clean || clean === "web source" || !clean.includes(".")) return "";
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(clean)}&sz=32`;
}

export const SearchHome: React.FC<SearchHomeProps> = ({
  lang,
  activeQuery,
  onSearchSubmit,
  onClearSearch,
  onGoDiscover,
  onOpenBhotu,
  onOpenTool,
  selectedCity,
  recentSearches,
  onClearRecent,
  onRemoveRecent,
  nepalTrends,
  globalTrends,
  trendsUpdatedAt,
  trendsLoading,
  onRefreshTrends,
  dismissedTrends,
  onDismissTrend,
  onRestoreTrends,
}) => {
  const t = COPY[lang];
  const cal = useLiveNepalCalendar();
  const [input, setInput] = useState(activeQuery);
  const [isOpen, setIsOpen] = useState(false);
  const [iconHubOpen, setIconHubOpen] = useState(false);
  const [searchTab, setSearchTab] = useState<SearchTab>("All");

  const [trendRegion, setTrendRegion] = useState<"nepal" | "global">("nepal");

  // Live search state
  const [searchState, setSearchState] = useState<{
    loading: boolean;
    data: LiveSearchPayload | null;
    error: string | null;
  }>({
    loading: false,
    data: null,
    error: null,
  });
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);

  const formRef = useRef<HTMLFormElement>(null);
  const resultsCacheRef = useRef<Map<string, LiveSearchPayload>>(new Map());

  // Reset tab to All when a brand new query is entered
  useEffect(() => {
    setInput(activeQuery);
    setSearchTab("All");
    setExpandedFaq(0);
  }, [activeQuery]);

  // Execute real live web search whenever activeQuery, searchTab, or lang changes
  useEffect(() => {
    if (!activeQuery.trim()) {
      setSearchState({ loading: false, data: null, error: null });
      return;
    }

    const cacheKey = `${activeQuery.trim().toLowerCase()}::${searchTab}::${lang}`;
    const cached = resultsCacheRef.current.get(cacheKey);
    if (cached) {
      setSearchState({ loading: false, data: cached, error: null });
      return;
    }

    let cancelled = false;
    setSearchState({ loading: true, data: null, error: null });

    performLiveSearch(activeQuery.trim(), searchTab, lang)
      .then((payload: ServiceSearchPayload) => {
        if (cancelled) return;
        const normalizedPayload = payload as LiveSearchPayload;
        resultsCacheRef.current.set(cacheKey, normalizedPayload);
        setSearchState({ loading: false, data: normalizedPayload, error: null });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : "Network error while searching.";
        setSearchState({ loading: false, data: null, error: msg });
      });

    return () => {
      cancelled = true;
    };
  }, [activeQuery, searchTab, lang]);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (formRef.current && !formRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setIconHubOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) {
      setIconHubOpen((v) => !v);
      setIsOpen(false);
      return;
    }
    setIsOpen(false);
    setIconHubOpen(false);
    onSearchSubmit(trimmed);
  };

  const retrySearch = () => {
    if (!activeQuery.trim()) return;
    const cacheKey = `${activeQuery.trim().toLowerCase()}::${searchTab}::${lang}`;
    resultsCacheRef.current.delete(cacheKey);
    setSearchState({ loading: true, data: null, error: null });
    performLiveSearch(activeQuery.trim(), searchTab, lang)
      .then((payload: ServiceSearchPayload) => {
        const normalizedPayload = payload as LiveSearchPayload;
        resultsCacheRef.current.set(cacheKey, normalizedPayload);
        setSearchState({ loading: false, data: normalizedPayload, error: null });
      })
      .catch((err: unknown) => {
        const msg = err instanceof Error ? err.message : "Network error while searching.";
        setSearchState({ loading: false, data: null, error: msg });
      });
  };

  // ======================== LIVE SEARCH RESULTS VIEW ========================
  if (activeQuery) {
    const normalized = activeQuery.toLowerCase();
    const isNepseQuery = /\b(nepse|share market|stock market|snorl|himstar)\b/.test(normalized);
    const isPatroQuery = /\b(patro|miti|mangsir|2083|nepali date|nepali calendar)\b/.test(normalized);
    const isRateQuery = /\b(petrol|diesel|lpg|gold price|silver price|gold rate)\b/.test(normalized);

    const resultsData = searchState.data;

    return (
      <main className="max-w-[1160px] mx-auto px-4 sm:px-6 pt-5 pb-16 w-full">
        {/* Search Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-3 border-b border-[var(--ng-line)] mb-6">
          {SEARCH_TABS.map(({ id, label, Icon }) => {
            const active = searchTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setSearchTab(id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? "bg-[var(--ng-brand)] text-white shadow-xs"
                    : "bg-[var(--ng-card)] text-[var(--ng-sub)] hover:text-[var(--ng-ink-strong)] border border-[var(--ng-line)]"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => {
              onClearSearch();
              setInput("");
            }}
            className="ml-auto text-xs font-semibold text-[var(--ng-sub)] hover:text-[var(--ng-brand)] whitespace-nowrap shrink-0 cursor-pointer pl-3"
          >
            ← Back to Search Home
          </button>
        </div>

        {/* Loading State */}
        {searchState.loading && (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 items-start">
            <div className="space-y-4">
              <div className="rounded-[14px] bg-[var(--ng-card)] p-5 border border-[var(--ng-line)]">
                <div className="flex items-center gap-2.5 mb-3">
                  <span className="w-7 h-7 rounded-lg bg-[var(--ng-brand)]/10 text-[var(--ng-brand)] grid place-items-center">
                    <Sparkles className="w-4 h-4 animate-spin" />
                  </span>
                  <span className="text-sm font-bold text-[var(--ng-ink-strong)]">
                    Searching live web for “{activeQuery}”...
                  </span>
                </div>
                <div className="space-y-2.5 animate-pulse">
                  <div className="h-3.5 bg-[var(--ng-fill)] rounded w-full" />
                  <div className="h-3.5 bg-[var(--ng-fill)] rounded w-11/12" />
                  <div className="h-3.5 bg-[var(--ng-fill)] rounded w-4/5" />
                </div>
              </div>

              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="rounded-[12px] bg-[var(--ng-card)] p-5 border border-[var(--ng-line)] animate-pulse space-y-2.5"
                >
                  <div className="h-3 bg-[var(--ng-fill)] rounded w-40" />
                  <div className="h-5 bg-[var(--ng-fill-2)] rounded w-3/4" />
                  <div className="h-3.5 bg-[var(--ng-fill)] rounded w-full" />
                  <div className="h-3.5 bg-[var(--ng-fill)] rounded w-5/6" />
                </div>
              ))}
            </div>

            <div className="rounded-[14px] bg-[var(--ng-card)] p-5 border border-[var(--ng-line)] animate-pulse space-y-3">
              <div className="h-5 bg-[var(--ng-fill-2)] rounded w-2/3" />
              <div className="h-3 bg-[var(--ng-fill)] rounded w-1/2" />
              <div className="h-20 bg-[var(--ng-fill)] rounded w-full" />
              <div className="h-3 bg-[var(--ng-fill)] rounded w-full" />
              <div className="h-3 bg-[var(--ng-fill)] rounded w-5/6" />
            </div>
          </div>
        )}

        {/* Error State */}
        {searchState.error && !searchState.loading && (
          <div className="rounded-[14px] bg-[var(--ng-card)] border border-[var(--ng-red)]/30 p-6 max-w-2xl">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[var(--ng-red)] shrink-0 mt-0.5" />
              <div className="space-y-3">
                <div>
                  <h2 className="text-base font-bold text-[var(--ng-ink-strong)]">
                    Could not complete live web search
                  </h2>
                  <p className="text-sm text-[var(--ng-sub)] mt-1">{searchState.error}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={retrySearch}
                    className="px-4 py-2 rounded-full bg-[var(--ng-brand)] hover:bg-[var(--ng-brand-hover)] text-white text-xs font-bold cursor-pointer"
                  >
                    Try Again
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenBhotu(activeQuery)}
                    className="px-4 py-2 rounded-full bg-[var(--ng-fill)] hover:bg-[var(--ng-fill-2)] text-[var(--ng-ink-strong)] text-xs font-bold cursor-pointer"
                  >
                    Ask PUNTE (पुन्टे)
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Live Search Results Content */}
        {resultsData && !searchState.loading && (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 items-start">
            {/* LEFT MAIN COLUMN */}
            <div className="space-y-5 min-w-0">
              {/* Contextual SearLok Live Nepal Cards (shown alongside real web results when relevant) */}
              {isNepseQuery && (
                <div className="rounded-[12px] bg-[var(--ng-card)] p-4 sm:p-5 border border-[var(--ng-line)] flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-[var(--ng-sub)]">
                      SearLok NEPSE Live · {NEPSE_DATA.asOf}
                    </div>
                    <div className="flex items-baseline gap-2.5 mt-1">
                      <span className="text-2xl font-extrabold text-[var(--ng-ink-strong)] tabular-nums">
                        {NEPSE_DATA.index}
                      </span>
                      <span className="text-sm font-bold text-[var(--ng-up)] tabular-nums">
                        ▲ {NEPSE_DATA.change}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenTool("nepse")}
                    className="px-3.5 py-2 rounded-full bg-[var(--ng-fill)] hover:bg-[var(--ng-fill-2)] text-xs font-bold text-[var(--ng-ink-strong)] cursor-pointer shrink-0"
                  >
                    Open NEPSE Board
                  </button>
                </div>
              )}

              {isPatroQuery && (
                <div className="rounded-[12px] bg-[var(--ng-card)] p-4 sm:p-5 border border-[var(--ng-line)] flex items-center justify-between gap-4">
                  <div>
                    <div className="text-xs font-semibold text-[var(--ng-sub)]">
                      Nepali Patro · Today
                    </div>
                    <div className="text-lg sm:text-xl font-extrabold text-[var(--ng-ink-strong)] mt-0.5">
                      {lang === "ne" ? `${cal.bsFullNe} (${cal.weekdayNe})` : `${cal.bsFull} (${cal.weekdayEn})`}
                    </div>
                    <div className="text-xs text-[var(--ng-sub)] mt-1">
                      {cal.adFormatted} · {lang === "ne" ? cal.tithiLineNe : cal.tithiLineEn} ·{" "}
                      <span className="font-semibold text-[var(--ng-brand)]">
                        {lang === "ne" ? cal.specialToday.titleNe : cal.specialToday.title}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenTool("patro")}
                    className="px-3.5 py-2 rounded-full bg-[var(--ng-fill)] hover:bg-[var(--ng-fill-2)] text-xs font-bold text-[var(--ng-ink-strong)] shrink-0 cursor-pointer"
                  >
                    Open Patro
                  </button>
                </div>
              )}

              {isRateQuery && (
                <div className="rounded-[12px] bg-[var(--ng-card)] p-4 border border-[var(--ng-line)] grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {QUICK_RATES.slice(1).map((r) => (
                    <div key={r.id} className="rounded-lg bg-[var(--ng-fill)] p-3">
                      <div className="text-xs text-[var(--ng-sub)]">{r.label}</div>
                      <div className="text-sm font-extrabold text-[var(--ng-ink-strong)] tabular-nums mt-0.5">
                        {r.value}
                      </div>
                      <div className="text-[11px] text-[var(--ng-faint)]">{r.sub}</div>
                    </div>
                  ))}
                </div>
              )}

              {/* 1. Grounded Live Overview Card */}
              {resultsData.directAnswer && (
                <section className="rounded-[14px] bg-[var(--ng-card)] p-5 border border-[var(--ng-line)] shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <img
                        src={PUNTE_LOGO_SRC}
                        alt="PUNTE (पुन्टे)"
                        referrerPolicy="no-referrer"
                        className="w-8 h-8 rounded-full object-cover bg-white shrink-0 shadow-xs"
                      />
                      <div>
                        <h2 className="text-sm font-extrabold text-[var(--ng-ink-strong)]">
                          SearLok Live Overview
                        </h2>
                        <p className="text-[11px] text-[var(--ng-sub)] flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-[var(--ng-brand)]" />
                          <span>Real-time web search synthesis</span>
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenBhotu(activeQuery)}
                      className="px-3 py-1.5 rounded-full bg-[var(--ng-fill)] hover:bg-[var(--ng-fill-2)] text-[var(--ng-brand)] text-xs font-bold whitespace-nowrap cursor-pointer transition-colors"
                    >
                      Ask PUNTE (पुन्टे) Follow-up
                    </button>
                  </div>

                  <div className="text-[14.5px] leading-relaxed text-[var(--ng-ink)] whitespace-pre-line">
                    {resultsData.directAnswer}
                  </div>

                  {resultsData.groundedSources.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-[var(--ng-line)] flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--ng-faint)]">
                        Sources:
                      </span>
                      {resultsData.groundedSources.slice(0, 5).map((src, i) => (
                        <a
                          key={`${src.url}-${i}`}
                          href={src.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--ng-fill)] hover:bg-[var(--ng-fill-2)] text-xs font-medium text-[var(--ng-ink)] transition-colors"
                        >
                          <Globe className="w-3 h-3 text-[var(--ng-brand)] shrink-0" />
                          <span className="truncate max-w-[160px]">{src.domain}</span>
                          <ExternalLink className="w-2.5 h-2.5 text-[var(--ng-faint)]" />
                        </a>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {/* 2. Top Stories & Live News Strip (when present) */}
              {resultsData.topStories.length > 0 && (
                <section className="space-y-3">
                  <div className="flex items-center justify-between gap-2 px-1">
                    <div className="flex items-center gap-2">
                      <Newspaper className="w-4 h-4 text-[var(--ng-brand)]" />
                      <h3 className="text-sm font-extrabold text-[var(--ng-ink-strong)]">
                        Top Stories &amp; Live News
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSearchTab("News")}
                      className="text-xs font-bold text-[var(--ng-brand)] hover:underline cursor-pointer"
                    >
                      See all news →
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {resultsData.topStories.slice(0, 6).map((story, idx) => (
                      <a
                        key={idx}
                        href={story.url?.startsWith("http") ? story.url : `https://www.google.com/search?q=${encodeURIComponent(story.title)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-[12px] bg-[var(--ng-card)] p-4 border border-[var(--ng-line)] hover:border-[var(--ng-brand)]/45 transition-all group flex flex-col justify-between gap-2"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--ng-sub)] mb-1.5">
                            <span className="font-bold text-[var(--ng-brand)] truncate">
                              {story.source}
                            </span>
                            {story.timeAgo && (
                              <span className="shrink-0 text-[var(--ng-faint)]">
                                {story.timeAgo}
                              </span>
                            )}
                          </div>
                          <h4 className="text-sm font-bold text-[var(--ng-ink-strong)] group-hover:text-[var(--ng-brand)] leading-snug line-clamp-2">
                            {story.title}
                          </h4>
                          {story.snippet && (
                            <p className="text-xs text-[var(--ng-sub)] mt-1.5 line-clamp-2">
                              {story.snippet}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-1 text-[11px] font-semibold text-[var(--ng-faint)] group-hover:text-[var(--ng-brand)]">
                          <span>Read full story</span>
                          <ExternalLink className="w-3 h-3" />
                        </div>
                      </a>
                    ))}
                  </div>
                </section>
              )}

              {/* 3. Real Organic Web Results */}
              <section className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 px-1">
                  <p className="text-xs text-[var(--ng-sub)]">
                    Showing <strong className="text-[var(--ng-ink-strong)]">{resultsData.webResults.length}</strong> live web results for{" "}
                    <strong className="text-[var(--ng-ink-strong)]">“{activeQuery}”</strong>
                    {searchTab !== "All" ? ` in ${searchTab}` : ""}
                  </p>
                  {resultsData.webSearchQueries?.length > 0 && (
                    <span className="text-[11px] text-[var(--ng-faint)] truncate max-w-xs">
                      Query: {resultsData.webSearchQueries[0]}
                    </span>
                  )}
                </div>

                {resultsData.webResults.map((res, idx) => {
                  const favicon = getFaviconUrl(res.displayUrl || res.source || res.url);
                  return (
                    <article
                      key={`${res.url}-${idx}`}
                      className="rounded-[12px] bg-[var(--ng-card)] p-4 sm:p-5 border border-[var(--ng-line)] hover:border-[var(--ng-brand)]/40 transition-all"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <div className="flex items-center gap-2 min-w-0 text-xs text-[var(--ng-sub)]">
                          <span className="w-5 h-5 rounded-full bg-[var(--ng-fill)] grid place-items-center shrink-0 overflow-hidden">
                            {favicon ? (
                              <img
                                src={favicon}
                                alt=""
                                className="w-3.5 h-3.5 object-contain"
                                onError={(e) => {
                                  (e.currentTarget as HTMLImageElement).style.display = "none";
                                }}
                              />
                            ) : (
                              <Globe className="w-3 h-3 text-[var(--ng-faint)]" />
                            )}
                          </span>
                          <span className="font-semibold text-[var(--ng-ink)] truncate">
                            {res.source}
                          </span>
                          {res.displayUrl && res.displayUrl !== res.source && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="truncate text-[var(--ng-faint)]">{res.displayUrl}</span>
                            </>
                          )}
                          {res.date && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="shrink-0 text-[var(--ng-faint)]">{res.date}</span>
                            </>
                          )}
                        </div>
                        {res.category && (
                          <span className="px-2 py-0.5 rounded-full bg-[var(--ng-fill)] text-[10px] font-bold text-[var(--ng-brand)] shrink-0">
                            {res.category}
                          </span>
                        )}
                      </div>

                      <a
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group inline-flex items-center gap-1.5 text-left"
                      >
                        <h3 className="text-base sm:text-[17px] font-bold text-[var(--ng-ink-strong)] group-hover:text-[var(--ng-brand)] group-hover:underline transition-colors leading-snug">
                          {res.title}
                        </h3>
                        <ArrowUpRight className="w-4 h-4 text-[var(--ng-faint)] group-hover:text-[var(--ng-brand)] shrink-0" />
                      </a>

                      <p className="text-sm text-[var(--ng-sub)] mt-1.5 leading-relaxed">
                        {res.snippet}
                      </p>

                      <div className="mt-2.5 flex items-center gap-3 text-xs">
                        <a
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-semibold text-[var(--ng-brand)] hover:underline inline-flex items-center gap-1"
                        >
                          <span>Visit page</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                        <button
                          type="button"
                          onClick={() => onOpenBhotu(`Summarize details about: ${res.title} (${activeQuery})`)}
                          className="font-semibold text-[var(--ng-sub)] hover:text-[var(--ng-ink-strong)] cursor-pointer"
                        >
                          Summarize with PUNTE (पुन्टे)
                        </button>
                      </div>
                    </article>
                  );
                })}
              </section>

              {/* 4. People Also Ask */}
              {resultsData.peopleAlsoAsk.length > 0 && (
                <section className="rounded-[14px] bg-[var(--ng-card)] border border-[var(--ng-line)] overflow-hidden">
                  <div className="px-5 py-3.5 border-b border-[var(--ng-line)]">
                    <h3 className="text-sm font-extrabold text-[var(--ng-ink-strong)]">
                      People also ask
                    </h3>
                  </div>
                  <div className="divide-y divide-[var(--ng-line)]">
                    {resultsData.peopleAlsoAsk.map((faq, idx) => {
                      const open = expandedFaq === idx;
                      return (
                        <div key={idx}>
                          <button
                            type="button"
                            onClick={() => setExpandedFaq(open ? null : idx)}
                            className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[var(--ng-fill)]/50 transition-colors cursor-pointer"
                          >
                            <span className="text-sm font-semibold text-[var(--ng-ink-strong)]">
                              {faq.question}
                            </span>
                            <ChevronDown
                              className={`w-4 h-4 text-[var(--ng-sub)] shrink-0 transition-transform ${
                                open ? "rotate-180 text-[var(--ng-brand)]" : ""
                              }`}
                            />
                          </button>
                          {open && (
                            <div className="px-5 pb-4 text-sm text-[var(--ng-sub)] leading-relaxed space-y-2">
                              <p>{faq.answer}</p>
                              <button
                                type="button"
                                onClick={() => onSearchSubmit(faq.question)}
                                className="inline-flex items-center gap-1 text-xs font-bold text-[var(--ng-brand)] hover:underline cursor-pointer"
                              >
                                <span>Search full results for this question</span>
                                <ChevronRight className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* 5. Related Searches */}
              {resultsData.relatedSearches.length > 0 && (
                <section className="rounded-[14px] bg-[var(--ng-card)] p-5 border border-[var(--ng-line)]">
                  <h3 className="text-sm font-extrabold text-[var(--ng-ink-strong)] mb-3">
                    Related searches
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {resultsData.relatedSearches.map((rel) => (
                      <button
                        key={rel}
                        type="button"
                        onClick={() => onSearchSubmit(rel)}
                        className="flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-[var(--ng-fill)] hover:bg-[var(--ng-fill-2)] text-left text-sm font-medium text-[var(--ng-ink-strong)] transition-colors cursor-pointer"
                      >
                        <Search className="w-3.5 h-3.5 text-[var(--ng-brand)] shrink-0" />
                        <span className="truncate">{rel}</span>
                      </button>
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* RIGHT SIDEBAR: STICKY KNOWLEDGE PANEL + LIVE NEWS DIGEST + VERIFIED SOURCES + SNAPSHOT */}
            <aside className="space-y-4 lg:sticky lg:top-[72px] lg:self-start lg:max-h-[calc(100dvh-88px)] lg:overflow-y-auto">
              {resultsData.knowledgePanel && (
                <div className="rounded-[14px] bg-[var(--ng-card)] p-5 border border-[var(--ng-line)] space-y-3">
                  <div>
                    <h3 className="text-lg font-extrabold text-[var(--ng-ink-strong)] leading-snug">
                      {resultsData.knowledgePanel.title}
                    </h3>
                    {resultsData.knowledgePanel.subtitle && (
                      <p className="text-xs font-semibold text-[var(--ng-brand)] mt-0.5">
                        {resultsData.knowledgePanel.subtitle}
                      </p>
                    )}
                  </div>

                  {resultsData.knowledgePanel.image && (
                    <div className="rounded-xl overflow-hidden bg-[var(--ng-fill)] border border-[var(--ng-line)] max-h-[180px]">
                      <img
                        src={resultsData.knowledgePanel.image}
                        alt={resultsData.knowledgePanel.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full max-h-[180px] object-cover"
                        onError={(e) => {
                          (e.currentTarget.parentElement as HTMLElement).style.display = "none";
                        }}
                      />
                    </div>
                  )}

                  <p className="text-sm text-[var(--ng-sub)] leading-relaxed">
                    {resultsData.knowledgePanel.description}
                  </p>

                  {Array.isArray(resultsData.knowledgePanel.facts) &&
                    resultsData.knowledgePanel.facts.length > 0 && (
                      <div className="pt-2 border-t border-[var(--ng-line)] space-y-2 text-xs">
                        {resultsData.knowledgePanel.facts.map((fact, idx) => (
                          <div
                            key={idx}
                            className="flex items-start justify-between gap-3 py-1 border-b border-[var(--ng-line)]/60 last:border-b-0"
                          >
                            <span className="font-semibold text-[var(--ng-sub)] shrink-0">
                              {fact.label}
                            </span>
                            <span className="font-bold text-[var(--ng-ink-strong)] text-right">
                              {fact.value}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                  {resultsData.knowledgePanel.officialUrl &&
                    resultsData.knowledgePanel.officialUrl.startsWith("http") && (
                      <a
                        href={resultsData.knowledgePanel.officialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[var(--ng-brand)] hover:bg-[var(--ng-brand-hover)] text-white text-xs font-bold transition-colors"
                      >
                        <span>Official Website</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                </div>
              )}

              {resultsData.topStories.length > 0 && (
                <div className="rounded-[14px] bg-[var(--ng-card)] p-5 border border-[var(--ng-line)]">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <h3 className="text-sm font-extrabold text-[var(--ng-ink-strong)] flex items-center gap-2">
                      <Newspaper className="w-4 h-4 text-[var(--ng-brand)]" />
                      <span>Live News Wire ({resultsData.topStories.length})</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => setSearchTab("News")}
                      className="text-xs font-semibold text-[var(--ng-brand)] hover:underline cursor-pointer"
                    >
                      All news
                    </button>
                  </div>
                  <div className="divide-y divide-[var(--ng-line)]">
                    {resultsData.topStories.map((st, idx) => (
                      <a
                        key={idx}
                        href={st.url?.startsWith("http") ? st.url : `https://www.google.com/search?q=${encodeURIComponent(st.title)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block py-2.5 first:pt-0 last:pb-0 group"
                      >
                        <div className="text-[11px] font-bold text-[var(--ng-brand)] flex items-center justify-between gap-2">
                          <span className="truncate">{st.source}</span>
                          {st.timeAgo && <span className="text-[var(--ng-faint)] font-normal shrink-0">{st.timeAgo}</span>}
                        </div>
                        <p className="text-xs font-bold text-[var(--ng-ink-strong)] group-hover:text-[var(--ng-brand)] line-clamp-2 mt-0.5 leading-snug">
                          {st.title}
                        </p>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {resultsData.groundedSources.length > 0 && (
                <div className="rounded-[14px] bg-[var(--ng-card)] p-5 border border-[var(--ng-line)]">
                  <h3 className="text-sm font-extrabold text-[var(--ng-ink-strong)] mb-3 flex items-center gap-2">
                    <Globe className="w-4 h-4 text-[var(--ng-brand)]" />
                    <span>All Live Web Sources ({resultsData.groundedSources.length})</span>
                  </h3>
                  <div className="space-y-1.5">
                    {resultsData.groundedSources.map((src, i) => (
                      <a
                        key={`${src.url}-${i}`}
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[var(--ng-fill)] hover:bg-[var(--ng-fill-2)] text-xs transition-colors group"
                      >
                        <span className="truncate font-semibold text-[var(--ng-ink-strong)] group-hover:text-[var(--ng-brand)]">
                          {src.domain}
                        </span>
                        <ExternalLink className="w-3.5 h-3.5 text-[var(--ng-faint)] group-hover:text-[var(--ng-brand)] shrink-0" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              <div className="rounded-[14px] bg-[var(--ng-card)] p-5 border border-[var(--ng-line)]">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-bold text-[var(--ng-ink-strong)]">
                    SearLok Live Snapshot
                  </h3>
                  <button
                    type="button"
                    onClick={onGoDiscover}
                    className="text-xs font-semibold text-[var(--ng-brand)] hover:underline cursor-pointer"
                  >
                    Open Discover
                  </button>
                </div>
                <div className="space-y-2.5 text-sm">
                  <div className="flex items-center justify-between py-1.5 border-b border-[var(--ng-line)]">
                    <span className="text-[var(--ng-sub)]">Patro</span>
                    <span className="font-semibold text-[var(--ng-ink-strong)]">
                      {lang === "ne" ? cal.bsFullNe : cal.bsFull}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1.5 border-b border-[var(--ng-line)]">
                    <span className="text-[var(--ng-sub)]">{selectedCity.city}</span>
                    <span className="font-semibold text-[var(--ng-ink-strong)] tabular-nums">
                      {selectedCity.temp}°C · {selectedCity.condition}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1.5 border-b border-[var(--ng-line)]">
                    <span className="text-[var(--ng-sub)]">NEPSE</span>
                    <span className="font-semibold text-[var(--ng-up)] tabular-nums">
                      {NEPSE_DATA.index} ▲
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1.5">
                    <span className="text-[var(--ng-sub)]">Gold Hallmark</span>
                    <span className="font-semibold text-[var(--ng-ink-strong)] tabular-nums">
                      Rs 255,700
                    </span>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        )}
      </main>
    );
  }

  // ======================== CLEAN SEARCH HOMEPAGE ========================
  const activeTrendList = trendRegion === "nepal" ? nepalTrends : globalTrends;

  // Deduplicated all live trends for the Search Icon hub and typing autocomplete
  const allLiveTrends: TrendingSearchItem[] = [];
  const seenSet = new Set<string>();
  for (const item of [...nepalTrends, ...globalTrends]) {
    const lower = item.query.toLowerCase();
    if (!seenSet.has(lower)) {
      seenSet.add(lower);
      allLiveTrends.push(item);
    }
  }

  const visibleHubTrends = allLiveTrends.filter(
    (item) => !dismissedTrends.includes(item.query)
  );

  const trimmedInput = input.trim();
  const typingMatches = trimmedInput
    ? [
        ...recentSearches.map((q) => ({ query: q, badge: "Your search", isRecent: true })),
        ...allLiveTrends.map((item) => ({
          query: item.query,
          badge: item.badge.replace(/^[^\w+#]+\s*/, "").trim() || "Trending",
          isRecent: false,
        })),
      ].filter((item, idx, arr) => {
        const lower = item.query.toLowerCase();
        return (
          lower.includes(trimmedInput.toLowerCase()) &&
          arr.findIndex((x) => x.query.toLowerCase() === lower) === idx
        );
      })
    : [];

  const showTypingDropdown = isOpen && trimmedInput.length > 0;
  const dropdownActive = showTypingDropdown || iconHubOpen;

  return (
    <main className="min-h-[calc(100dvh-130px)] flex flex-col items-center justify-start pt-[max(40px,calc(16dvh-34px))] px-4 sm:px-6 pb-12 text-center">
      <button
        type="button"
        onClick={() => {
          setInput("");
          setIsOpen(false);
          setIconHubOpen(false);
          onClearSearch();
        }}
        className="mb-6 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--ng-brand)] rounded-xl px-2 py-1"
        aria-label="SearLok Home"
      >
        <NiguroLogo size="lg" />
      </button>

      {/* Main Search Input */}
      <form
        ref={formRef}
        onSubmit={submit}
        role="search"
        className={`relative w-full max-w-[660px] bg-[var(--ng-card)] text-left transition-shadow ${
          dropdownActive
            ? "rounded-t-[30px] shadow-[0_12px_32px_rgba(0,0,0,0.09)] border border-[var(--ng-line)]"
            : "rounded-full shadow-[0_6px_24px_rgba(0,0,0,0.055)] border border-[var(--ng-line)]"
        }`}
      >
        <div className="h-[58px] md:h-[62px] flex items-center pl-2.5 pr-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setIconHubOpen((v) => !v);
              setIsOpen(false);
            }}
            title="Show all trending & recent searches"
            aria-label="Show all trending & recent searches"
            aria-expanded={iconHubOpen}
            className={`w-10 h-10 rounded-full grid place-items-center shrink-0 transition-colors cursor-pointer ${
              iconHubOpen
                ? "bg-[var(--ng-brand)] text-white"
                : "text-[var(--ng-faint)] hover:text-[var(--ng-brand)] hover:bg-[var(--ng-fill)]"
            }`}
          >
            <Search className="w-5 h-5" />
          </button>

          <input
            type="search"
            value={input}
            onFocus={() => {
              if (input.trim()) {
                setIsOpen(true);
                setIconHubOpen(false);
              }
            }}
            onChange={(e) => {
              const val = e.target.value;
              setInput(val);
              setIconHubOpen(false);
              setIsOpen(val.trim().length > 0);
            }}
            placeholder={t.searchPlaceholder}
            aria-label="Search SearLok and web"
            autoComplete="off"
            className="flex-1 min-w-0 h-full bg-transparent border-0 outline-none text-[15.5px] text-[var(--ng-ink)] placeholder:text-[var(--ng-faint)]"
          />

          <div className="flex items-center gap-1.5 shrink-0">
            {input && (
              <button
                type="button"
                onClick={() => {
                  setInput("");
                  setIsOpen(false);
                }}
                aria-label="Clear search"
                className="w-9 h-9 rounded-full grid place-items-center text-[var(--ng-sub)] hover:text-[var(--ng-ink-strong)] hover:bg-[var(--ng-fill)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                setIconHubOpen(false);
                onOpenBhotu(trimmedInput || undefined);
              }}
              aria-label={t.askBhotu}
              title={t.askBhotu}
              className="w-9 h-9 rounded-full overflow-hidden grid place-items-center hover:ring-2 hover:ring-[var(--ng-brand)]/40 transition-all cursor-pointer bg-white shrink-0 shadow-xs"
            >
              <img
                src={PUNTE_LOGO_SRC}
                alt="PUNTE (पुन्टे)"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </button>

            <button
              type="submit"
              aria-label="Search"
              title="Search"
              className="w-11 h-11 rounded-full bg-[var(--ng-brand)] hover:bg-[var(--ng-brand-hover)] text-white grid place-items-center shadow-sm transition-colors cursor-pointer"
            >
              <Search className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Typing-only Dropdown: Appears ONLY when user types a search query */}
        {showTypingDropdown && (
          <div className="absolute left-0 right-0 top-full bg-[var(--ng-card)] rounded-b-[24px] border-t border-[var(--ng-line)] shadow-[0_14px_30px_rgba(0,0,0,0.12)] py-2 z-30 overflow-hidden">
            {typingMatches.slice(0, 6).map((item) => (
              <div
                key={item.query}
                className="w-full px-5 py-2 flex items-center justify-between gap-3 hover:bg-[var(--ng-fill)]"
              >
                <button
                  type="button"
                  onClick={() => {
                    setInput(item.query);
                    setIsOpen(false);
                    onSearchSubmit(item.query);
                  }}
                  className="flex-1 min-w-0 flex items-center gap-3 text-left text-sm text-[var(--ng-ink)] cursor-pointer"
                >
                  {item.isRecent ? (
                    <Clock className="w-4 h-4 text-[var(--ng-faint)] shrink-0" />
                  ) : (
                    <TrendingUp className="w-4 h-4 text-[var(--ng-brand)] shrink-0" />
                  )}
                  <span className="truncate font-medium">{item.query}</span>
                </button>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[11px] font-bold text-[var(--ng-brand)] bg-[var(--ng-brand)]/10 px-2 py-0.5 rounded-full">
                    {item.badge}
                  </span>
                  {item.isRecent && (
                    <button
                      type="button"
                      onClick={() => onRemoveRecent(item.query)}
                      aria-label={`Remove ${item.query}`}
                      className="p-1 text-[var(--ng-faint)] hover:text-[var(--ng-red)] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}

            <div className="border-t border-[var(--ng-line)] mt-1">
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onSearchSubmit(trimmedInput);
                }}
                className="w-full px-5 py-2.5 flex items-center justify-between text-left text-sm font-bold text-[var(--ng-ink-strong)] hover:bg-[var(--ng-fill)] cursor-pointer"
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Search className="w-4 h-4 text-[var(--ng-brand)] shrink-0" />
                  <span className="truncate">Search live web for “{trimmedInput}”</span>
                </span>
                <span className="text-xs font-normal text-[var(--ng-sub)] shrink-0 ml-2">
                  Full results
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onOpenBhotu(trimmedInput);
                }}
                className="w-full px-5 py-2 flex items-center justify-between text-left text-sm font-semibold text-[var(--ng-brand)] hover:bg-[var(--ng-fill)] cursor-pointer"
              >
                <span className="flex items-center gap-2.5 truncate">
                  <img
                    src={PUNTE_LOGO_SRC}
                    alt="PUNTE"
                    className="w-4 h-4 rounded-full object-cover shrink-0"
                  />
                  <span className="truncate">Ask PUNTE (पुन्टे): “{trimmedInput}”</span>
                </span>
                <span className="text-xs font-normal text-[var(--ng-sub)] shrink-0 ml-2">
                  Instant AI chat
                </span>
              </button>
            </div>
          </div>
        )}

        {/* Search Icon Hub Popover: All Trending & Your Searches with click, delete, search & auto-return */}
        {iconHubOpen && (
          <div className="absolute left-0 right-0 top-full bg-[var(--ng-card)] rounded-b-[24px] border-t border-[var(--ng-line)] shadow-[0_18px_40px_rgba(0,0,0,0.14)] py-3 z-30 max-h-[68dvh] overflow-y-auto">
            <div className="px-5 pb-2.5 mb-2 border-b border-[var(--ng-line)] flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-[var(--ng-ink-strong)] flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-[var(--ng-brand)]" />
                <span>All Trending &amp; Recent Searches</span>
              </span>
              <div className="flex items-center gap-3">
                {dismissedTrends.length > 0 && (
                  <button
                    type="button"
                    onClick={onRestoreTrends}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[var(--ng-brand)] hover:underline cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restore all ({dismissedTrends.length})</span>
                  </button>
                )}
                {recentSearches.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearRecent}
                    className="text-xs font-semibold text-[var(--ng-sub)] hover:text-[var(--ng-brand)] cursor-pointer"
                  >
                    Clear history
                  </button>
                )}
              </div>
            </div>

            {recentSearches.length > 0 && (
              <div className="pb-2 mb-2 border-b border-[var(--ng-line)]">
                <div className="px-5 py-1 text-[11px] font-bold uppercase tracking-wider text-[var(--ng-faint)]">
                  Your Searches ({recentSearches.length})
                </div>
                {recentSearches.map((q) => (
                  <div
                    key={`hub-rec-${q}`}
                    className="px-5 py-1.5 hover:bg-[var(--ng-fill)] flex items-center justify-between gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setInput(q);
                        setIconHubOpen(false);
                        onSearchSubmit(q);
                      }}
                      className="flex-1 min-w-0 flex items-center gap-2.5 text-left text-sm text-[var(--ng-ink)] cursor-pointer"
                    >
                      <Clock className="w-4 h-4 text-[var(--ng-faint)] shrink-0" />
                      <span className="truncate font-medium">{q}</span>
                    </button>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setInput(q);
                          setIconHubOpen(false);
                          onSearchSubmit(q);
                        }}
                        title="Search"
                        aria-label={`Search ${q}`}
                        className="w-7 h-7 rounded-full hover:bg-[var(--ng-fill-2)] text-[var(--ng-brand)] grid place-items-center cursor-pointer"
                      >
                        <Search className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveRecent(q)}
                        title="Delete"
                        aria-label={`Delete ${q}`}
                        className="w-7 h-7 rounded-full hover:bg-[var(--ng-fill-2)] text-[var(--ng-sub)] hover:text-[var(--ng-red)] grid place-items-center cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="px-5 py-1 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[var(--ng-faint)]">
              <span>Top Trending Searches ({visibleHubTrends.length})</span>
              <button
                type="button"
                onClick={onRefreshTrends}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--ng-brand)] normal-case hover:underline cursor-pointer"
              >
                <RefreshCw className={`w-3 h-3 ${trendsLoading ? "animate-spin" : ""}`} />
                <span>Refresh</span>
              </button>
            </div>

            {visibleHubTrends.length === 0 ? (
              <div className="px-5 py-4 text-center text-xs text-[var(--ng-sub)]">
                All trending items hidden.{" "}
                <button
                  type="button"
                  onClick={onRestoreTrends}
                  className="text-[var(--ng-brand)] font-bold hover:underline cursor-pointer"
                >
                  Restore all trending searches
                </button>
              </div>
            ) : (
              visibleHubTrends.map((item) => (
                <div
                  key={`hub-tr-${item.query}`}
                  className="px-5 py-1.5 hover:bg-[var(--ng-fill)] flex items-center justify-between gap-2"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setInput(item.query);
                      setIconHubOpen(false);
                      onSearchSubmit(item.query);
                    }}
                    className="flex-1 min-w-0 flex items-center gap-2.5 text-left text-sm text-[var(--ng-ink)] cursor-pointer"
                  >
                    <TrendingUp className="w-4 h-4 text-[var(--ng-brand)] shrink-0" />
                    <span className="truncate font-medium">{item.query}</span>
                    <span className="text-[11px] text-[var(--ng-faint)] shrink-0 hidden sm:inline">
                      · {item.category}
                    </span>
                  </button>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setInput(item.query);
                        setIconHubOpen(false);
                        onSearchSubmit(item.query);
                      }}
                      title="Search"
                      aria-label={`Search ${item.query}`}
                      className="w-7 h-7 rounded-full hover:bg-[var(--ng-fill-2)] text-[var(--ng-brand)] grid place-items-center cursor-pointer"
                    >
                      <Search className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDismissTrend(item.query)}
                      title="Delete"
                      aria-label={`Delete ${item.query}`}
                      className="w-7 h-7 rounded-full hover:bg-[var(--ng-fill-2)] text-[var(--ng-sub)] hover:text-[var(--ng-red)] grid place-items-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </form>

      {/* Quick Portal Strip with crisp vertical dividers + Special Today */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[13px] font-medium text-[var(--ng-ink)]">
        <button
          type="button"
          onClick={() => onOpenTool("patro")}
          className="inline-flex items-center gap-1.5 hover:text-[var(--ng-brand)] transition-colors cursor-pointer"
        >
          <Calendar className="w-3.5 h-3.5 text-[var(--ng-brand)]" />
          <span>{lang === "ne" ? cal.bsFullNe : cal.bsFull}</span>
        </button>
        <span aria-hidden="true" className="h-3.5 w-px bg-[var(--ng-line)]" />
        <button
          type="button"
          onClick={() => onOpenTool("patro")}
          className="inline-flex items-center gap-1.5 text-[var(--ng-brand)] font-semibold hover:underline transition-colors cursor-pointer"
          title={lang === "ne" ? cal.specialToday.descriptionNe : cal.specialToday.description}
        >
          <Sparkles className="w-3.5 h-3.5 shrink-0" />
          <span>
            {lang === "ne"
              ? `आजको विशेष: ${cal.specialToday.titleNe}`
              : `Special Today: ${cal.specialToday.title}`}
          </span>
        </button>
        <span aria-hidden="true" className="h-3.5 w-px bg-[var(--ng-line)]" />
        <button
          type="button"
          onClick={() => onOpenTool("weather")}
          className="inline-flex items-center gap-1.5 hover:text-[var(--ng-brand)] transition-colors cursor-pointer tabular-nums"
        >
          <CloudFog className="w-3.5 h-3.5 text-[var(--ng-brand)]" />
          <span>
            {selectedCity.city} {selectedCity.temp}°C
          </span>
        </button>
        <span aria-hidden="true" className="h-3.5 w-px bg-[var(--ng-line)]" />
        <button
          type="button"
          onClick={() => onOpenTool("nepse")}
          className="inline-flex items-center gap-1.5 hover:text-[var(--ng-brand)] transition-colors cursor-pointer tabular-nums"
        >
          <span>NEPSE {NEPSE_DATA.index}</span>
          <span className="text-[var(--ng-up)] font-bold">▲ +0.01%</span>
        </button>
      </div>

      {/* ALL TOP TRENDING SEARCHES SHOWCASE CARD */}
      <section
        aria-label="Top Trending Searches Right Now"
        className="mt-8 w-full max-w-[880px] rounded-[22px] bg-[var(--ng-card)] border border-[var(--ng-line)] shadow-[0_8px_32px_rgba(0,0,0,0.05)] text-left overflow-hidden"
      >
        <div className="px-5 sm:px-6 pt-5 pb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Flame className="w-6 h-6 text-[var(--ng-brand)] shrink-0" />
            <div>
              <h2 className="text-[15.5px] font-extrabold text-[var(--ng-ink-strong)] leading-snug">
                Top Trending Searches Right Now
              </h2>
              <p className="text-xs text-[var(--ng-sub)]">
                Showing all {activeTrendList.length} live trending searches · Updated {trendsUpdatedAt}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTrendRegion("nepal")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                trendRegion === "nepal"
                  ? "bg-[var(--ng-brand)] text-white shadow-xs"
                  : "bg-[var(--ng-fill)] text-[var(--ng-ink-strong)] hover:bg-[var(--ng-fill-2)]"
              }`}
            >
              <span className="text-[11px] font-extrabold opacity-85">NP</span>
              <span>Nepal Hot</span>
            </button>

            <button
              type="button"
              onClick={() => setTrendRegion("global")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                trendRegion === "global"
                  ? "bg-[var(--ng-brand)] text-white shadow-xs"
                  : "bg-[var(--ng-fill)] text-[var(--ng-ink-strong)] hover:bg-[var(--ng-fill-2)]"
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Global Viral</span>
            </button>

            <button
              type="button"
              onClick={onRefreshTrends}
              disabled={trendsLoading}
              title="Refresh live trends"
              aria-label="Refresh live trends"
              className="w-9 h-9 rounded-full bg-[var(--ng-fill)] hover:bg-[var(--ng-fill-2)] border border-[var(--ng-line)] text-[var(--ng-ink)] hover:text-[var(--ng-brand)] grid place-items-center transition-colors cursor-pointer"
            >
              <RefreshCw
                className={`w-4 h-4 ${trendsLoading ? "animate-spin text-[var(--ng-brand)]" : ""}`}
              />
            </button>
          </div>
        </div>

        <div className="px-5 sm:px-6 pb-5 sm:pb-6 grid grid-cols-1 md:grid-cols-2 gap-3">
          {activeTrendList.map((item, idx) => {
            const cleanBadge = item.badge.replace(/^[^\w+#]+\s*/, "").trim() || "Hot";
            const isRising = /rising/i.test(cleanBadge);
            return (
              <button
                key={`${trendRegion}-${item.query}`}
                type="button"
                onClick={() => onSearchSubmit(item.query)}
                className="group flex items-center justify-between gap-3 px-4 py-3 rounded-[14px] bg-[var(--ng-fill)]/75 hover:bg-[var(--ng-fill)] border border-[var(--ng-line)]/50 hover:border-[var(--ng-brand)]/35 text-left transition-all cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-7 h-7 rounded-full bg-[var(--ng-brand)] text-white text-xs font-extrabold grid place-items-center shrink-0 tabular-nums shadow-xs">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-bold text-[var(--ng-ink-strong)] group-hover:text-[var(--ng-brand)] truncate transition-colors">
                      {item.query}
                    </div>
                    <div className="text-[11.5px] text-[var(--ng-sub)] flex items-center gap-1.5 mt-0.5">
                      <span>{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{item.volume}</span>
                    </div>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--ng-card)] text-[11px] font-bold border shrink-0 whitespace-nowrap ${
                    isRising
                      ? "border-indigo-300/70 text-indigo-600 dark:border-indigo-500/40 dark:text-indigo-300"
                      : "border-[var(--ng-brand)]/35 text-[var(--ng-brand)]"
                  }`}
                >
                  <TrendingUp className="w-3 h-3" />
                  <span>{cleanBadge}</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <div className="mt-6 md:hidden inline-flex items-center gap-1 p-1 rounded-full bg-[var(--ng-card)]/60 backdrop-blur-md border border-[var(--ng-line)]">
        <button
          type="button"
          onClick={onGoDiscover}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold text-[var(--ng-sub)] cursor-pointer"
        >
          <Compass className="w-3.5 h-3.5" />
          <span>{t.discover}</span>
        </button>
        <button
          type="button"
          onClick={() => onOpenBhotu()}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[var(--ng-brand)] text-white cursor-pointer"
        >
          <img
            src={PUNTE_LOGO_SRC}
            alt="PUNTE (पुन्टे)"
            className="w-4 h-4 rounded-full object-cover bg-white"
          />
          <span>{t.askBhotu}</span>
        </button>
      </div>
    </main>
  );
};
