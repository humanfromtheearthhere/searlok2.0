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
  Calendar,
  Flame,
  Globe,
  RefreshCw,
  ExternalLink,
  Newspaper,
  SquarePlay,
  ShoppingBag,
  CheckCircle2,
  AlertCircle,
  Trash2,
  RotateCcw,
  Image as ImageIcon,
  Map as MapIcon,
  MoreVertical,
  ChevronLeft,
  Sun,
  CloudRain,
  Cloud,
  Info,
  PanelLeftOpen,
} from "lucide-react";
import {
  NiguroLogo,
  SEARLOK_LOGO_SRC,
  PUNTE_AI_LOGO_SRC,
  PUNTE_SPARKLE_ANIM_SRC,
} from "./NiguroLogo";
import {
  NepalSearchSidebar,
  NepalTopMountains,
  SidebarTabId,
} from "./NepalHeritageArt";
import {
  COPY,
  LangCode,
  CityWeather,
  NepseData,
  QUICK_RATES,
  TrendingSearchItem,
} from "../data/niguroData";
import {
  performLiveSearch,
  LiveSearchPayload as ServiceSearchPayload,
  MapLocationItem,
} from "../services/liveServices";
import { useLiveNepalCalendar } from "../utils/nepaliCalendar";

type SearchTab = "All" | "News" | "Videos" | "Images" | "Shopping" | "Maps" | "Facts" | "Nepal";

interface WebResult {
  title: string;
  url: string;
  displayUrl: string;
  source: string;
  sourceDomain?: string;
  snippet: string;
  date?: string;
  category?: string;
  verified?: boolean;
  image?: string;
  price?: string;
  rating?: string;
  seller?: string;
  duration?: string;
  views?: string;
  channel?: string;
  lat?: number;
  lon?: number;
  mapType?: string;
  bbox?: [number, number, number, number];
}

interface TopStory {
  title: string;
  source: string;
  sourceDomain?: string;
  timeAgo?: string;
  url: string;
  snippet?: string;
  image?: string;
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
  mapLocations?: MapLocationItem[];
  unavailableReason?: string;
  peopleAlsoAsk: PeopleAlsoAskItem[];
  relatedSearches: string[];
  groundedSources: GroundedSource[];
  webSearchQueries: string[];
}

interface SearchHomeProps {
  lang: LangCode;
  activeQuery: string;
  activeTab?: SearchTab;
  onTabChange?: (tab: SearchTab) => void;
  onSearchSubmit: (q: string, tabOverride?: SearchTab) => void;
  onClearSearch: () => void;
  onGoDiscover: () => void;
  onOpenBhotu: (q?: string) => void;
  onOpenTool: (tool: string) => void;
  selectedCity: CityWeather;
  nepseData: NepseData;
  nepseLoading?: boolean;
  onRefreshNepse?: () => void;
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
  sidebarOpen: boolean;
  onCloseSidebar: () => void;
  onOpenSidebar: () => void;
  trendsOpen: boolean;
  onCloseTrends: () => void;
  onOpenTrends: () => void;
  infoCardOpen: boolean;
  onCloseInfoCard: () => void;
  onOpenInfoCard: () => void;
  highInfoMode: boolean;
  onToggleHighInfo: (forceOn?: boolean) => void;
}

const SEARCH_TABS: Array<{ id: SearchTab; label: string; Icon: React.FC<{ className?: string }> }> = [
  { id: "All", label: "Search", Icon: Search },
  { id: "News", label: "News", Icon: Newspaper },
  { id: "Videos", label: "Videos", Icon: SquarePlay },
  { id: "Images", label: "Images", Icon: ImageIcon },
  { id: "Shopping", label: "Shopping", Icon: ShoppingBag },
  { id: "Maps", label: "Maps", Icon: MapIcon },
];

function getSubtopicsForResult(title: string, category?: string): string[] {
  const lower = `${title} ${category || ""}`.toLowerCase();
  if (lower.includes("nepal") && lower.includes("wikipedia")) {
    return ["Geography", "History", "Culture", "Economy"];
  }
  if (lower.includes("tourism") || lower.includes("visit") || lower.includes("travel")) {
    return ["Travel Guide", "Top Destinations", "Travel Tips", "About"];
  }
  if (lower.includes("nepse") || lower.includes("market") || lower.includes("stock")) {
    return ["Live Index", "Top Gainers", "Turnover", "Sectors"];
  }
  if (lower.includes("news") || lower.includes("post") || lower.includes("times")) {
    return ["Top Headlines", "Latest Updates", "Analysis"];
  }
  return ["Overview", "Key Facts", "Latest Updates"];
}

function extractRealDomain(
  sourceDomain?: string,
  displayUrl?: string,
  url?: string,
  sourceName?: string
): string {
  const candidates = [sourceDomain, displayUrl, url];
  for (const raw of candidates) {
    if (!raw) continue;
    const clean = raw
      .replace(/^https?:\/\//i, "")
      .replace(/^www\./i, "")
      .split("/")[0]
      .split("?")[0]
      .trim()
      .toLowerCase();
    if (
      clean &&
      clean.includes(".") &&
      clean !== "news.google.com" &&
      clean !== "web source"
    ) {
      return clean;
    }
  }
  // Heuristic domain from common publisher display name (e.g., "The Kathmandu Post" -> "kathmandupost.com")
  const s = (sourceName || "").toLowerCase().trim();
  if (s.includes("kathmandu post")) return "kathmandupost.com";
  if (s.includes("himalayan times")) return "thehimalayantimes.com";
  if (s.includes("republica")) return "myrepublica.nagariknetwork.com";
  if (s.includes("setopati")) return "setopati.com";
  if (s.includes("onlinekhabar")) return "onlinekhabar.com";
  if (s.includes("nepalitimes")) return "nepalitimes.com";
  if (s.includes("bbc")) return "bbc.com";
  if (s.includes("reuters")) return "reuters.com";
  if (s.includes("cnn")) return "cnn.com";
  if (s.includes("menafn")) return "menafn.com";
  return "";
}

const WebsiteLogo: React.FC<{
  sourceDomain?: string;
  displayUrl?: string;
  url?: string;
  source: string;
}> = ({ sourceDomain, displayUrl, url, source }) => {
  const domain = extractRealDomain(sourceDomain, displayUrl, url, source);
  const [stage, setStage] = useState<0 | 1 | 2>(domain ? 0 : 2);

  useEffect(() => {
    setStage(domain ? 0 : 2);
  }, [domain]);

  if (stage === 2 || !domain) {
    const initial = (source || domain || "W").trim().charAt(0).toUpperCase() || "W";
    return (
      <span className="w-7 h-7 rounded-full bg-[var(--ng-brand)]/10 text-[var(--ng-brand)] border border-[var(--ng-brand)]/20 grid place-items-center shrink-0 text-xs font-extrabold">
        {initial}
      </span>
    );
  }

  const src =
    stage === 0
      ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=64`
      : `https://icons.duckduckgo.com/ip3/${encodeURIComponent(domain)}.ico`;

  return (
    <span className="w-7 h-7 rounded-full bg-white border border-[var(--ng-line)] grid place-items-center shrink-0 overflow-hidden shadow-2xs">
      <img
        src={src}
        alt={source}
        referrerPolicy="no-referrer"
        className="w-4 h-4 object-contain"
        onError={() => setStage((s) => (s === 0 ? 1 : 2))}
      />
    </span>
  );
};

const ResultThumbnail: React.FC<{
  src?: string;
  alt: string;
  href: string;
}> = ({ src, alt, href }) => {
  const [broken, setBroken] = useState(false);

  useEffect(() => {
    setBroken(false);
  }, [src]);

  if (!src || !src.startsWith("http") || broken) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="w-full sm:w-[156px] h-[116px] sm:h-[104px] rounded-[12px] overflow-hidden bg-[var(--ng-fill)] border border-[var(--ng-line)]/70 shrink-0 block group"
    >
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        onError={() => setBroken(true)}
      />
    </a>
  );
};

export const SearchHome: React.FC<SearchHomeProps> = ({
  lang,
  activeQuery,
  activeTab,
  onTabChange,
  onSearchSubmit,
  onClearSearch,
  onGoDiscover,
  onOpenBhotu,
  onOpenTool,
  selectedCity,
  nepseData,
  nepseLoading = false,
  onRefreshNepse,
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
  sidebarOpen,
  onCloseSidebar,
  onOpenSidebar,
  trendsOpen,
  onCloseTrends,
  onOpenTrends,
  infoCardOpen,
  onCloseInfoCard,
  onOpenInfoCard,
  highInfoMode,
  onToggleHighInfo,
}) => {
  const t = COPY[lang];
  const cal = useLiveNepalCalendar();
  const [input, setInput] = useState(activeQuery);
  const [isOpen, setIsOpen] = useState(false);
  const [iconHubOpen, setIconHubOpen] = useState(false);
  const [internalTab, setInternalTab] = useState<SearchTab>(activeTab || "All");
  const searchTab = activeTab ?? internalTab;
  const setSearchTab = (nextTab: SearchTab) => {
    setInternalTab(nextTab);
    onTabChange?.(nextTab);
  };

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
  const [selectedMapIdx, setSelectedMapIdx] = useState<number>(0);

  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const pendingTabRef = useRef<SearchTab | null>(null);
  const resultsCacheRef = useRef<Map<string, LiveSearchPayload>>(new Map());

  // Sync input and tab when query changes (preserving controlled activeTab for deep links)
  useEffect(() => {
    setInput(activeQuery);
    if (pendingTabRef.current) {
      setSearchTab(pendingTabRef.current);
      pendingTabRef.current = null;
    } else if (!activeTab) {
      setInternalTab("All");
    }
    setExpandedFaq(0);
    setSelectedMapIdx(0);
  }, [activeQuery]);

  useEffect(() => {
    setSelectedMapIdx(0);
  }, [searchTab]);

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
        if (normalizedPayload.webResults.length > 0) {
          resultsCacheRef.current.set(cacheKey, normalizedPayload);
        }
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
    const isNepseQuery = /\b(nepse|nepal stock|share market|stock market|top gainers|top losers|mabel|nabbc)\b/.test(normalized);
    const isPatroQuery = /\b(patro|miti|mangsir|2083|nepali date|nepali calendar)\b/.test(normalized);
    const isRateQuery = /\b(petrol|diesel|lpg|gold price|silver price|gold rate)\b/.test(normalized);

    const resultsData = searchState.data;
    const isNepalQuery = /\bnepal\b/.test(normalized);
    const sidebarTrends = (trendRegion === "nepal" ? nepalTrends : globalTrends).slice(0, 5);
    const WxIcon =
      selectedCity.wxType === "clear"
        ? Sun
        : selectedCity.wxType === "rain"
        ? CloudRain
        : selectedCity.wxType === "cloud"
        ? Cloud
        : CloudFog;

    return (
      <main className="relative flex-1 w-full overflow-x-clip pb-8">
        {/* Himalayan Mountains Watercolor Backdrop along the Top */}
        <NepalTopMountains />

        {/* FIXED LEFT VERTICAL SIDEBAR RAIL (closeable & reopenable) */}
        {sidebarOpen ? (
          <div className="hidden lg:block fixed left-3 xl:left-5 top-[72px] z-30">
            <NepalSearchSidebar
              activeTab={searchTab}
              onHome={() => {
                onClearSearch();
                setInput("");
              }}
              onSelectTab={(tab: SidebarTabId) => setSearchTab(tab)}
              onClose={onCloseSidebar}
            />
          </div>
        ) : (
          <button
            type="button"
            onClick={onOpenSidebar}
            title="Open sidebar"
            aria-label="Open sidebar"
            className="hidden lg:inline-flex fixed left-3 top-[72px] z-30 items-center gap-1.5 px-3 py-2 rounded-full bg-[var(--ng-card)] border border-[var(--ng-line)] shadow-md text-xs font-bold text-[var(--ng-ink-strong)] hover:text-[var(--ng-brand)] cursor-pointer transition-colors"
          >
            <PanelLeftOpen className="w-4 h-4 text-[var(--ng-brand)]" />
            <span>Sidebar</span>
          </button>
        )}

        <div
          className={`relative z-10 max-w-[1340px] mx-auto px-3 sm:px-6 pt-4 ${
            sidebarOpen ? "lg:pl-[104px]" : ""
          }`}
        >
          {/* MAIN SEARCH WORKSPACE */}
          <div className="flex-1 min-w-0">
            {/* Mobile / Tablet Category Pill Bar ONLY (hidden on lg+ where fixed left sidebar sits) */}
            <div className="flex lg:hidden items-center gap-2 overflow-x-auto pb-3 mb-2">
              {SEARCH_TABS.map(({ id, label, Icon }) => {
                const active = searchTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSearchTab(id)}
                    className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                      active
                        ? "bg-[var(--ng-brand)] text-white shadow-sm"
                        : "bg-[var(--ng-card)] text-[var(--ng-ink)] hover:text-[var(--ng-brand)] border border-[var(--ng-line)] shadow-2xs"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{label}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setSearchTab(searchTab === "Nepal" ? "Facts" : "Nepal")}
                className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                  searchTab === "Nepal" || searchTab === "Facts"
                    ? "bg-[var(--ng-brand)] text-white border-transparent shadow-sm"
                    : "bg-[var(--ng-card)] text-[var(--ng-ink)] border-[var(--ng-line)] hover:text-[var(--ng-brand)]"
                }`}
              >
                <span>{searchTab === "Nepal" ? "Nepal" : searchTab === "Facts" ? "Facts" : "More"}</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-75" />
              </button>
            </div>

            {/* Result count, High Info & Panel Restore Controls, Back to Home */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 mb-4 px-0.5">
              {!searchState.loading && resultsData ? (
                <p className="text-xs text-[var(--ng-sub)] tabular-nums">
                  About {(resultsData.webResults.length * 412000 + 84000).toLocaleString("en-IN")} results (0.42 seconds)
                </p>
              ) : (
                <span />
              )}

              <div className="flex flex-wrap items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={() => onToggleHighInfo()}
                  aria-pressed={highInfoMode}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                    highInfoMode
                      ? "bg-[var(--ng-brand)] text-white border-transparent shadow-xs"
                      : "bg-[var(--ng-card)] text-[var(--ng-ink-strong)] border-[var(--ng-line)] hover:border-[var(--ng-brand)]/40 hover:text-[var(--ng-brand)]"
                  }`}
                >
                  <Info className="w-3.5 h-3.5" />
                  <span>{highInfoMode ? "High Info: On" : "Show High Info"}</span>
                </button>

                {!infoCardOpen && (
                  <button
                    type="button"
                    onClick={onOpenInfoCard}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--ng-card)] border border-[var(--ng-line)] text-xs font-semibold text-[var(--ng-sub)] hover:text-[var(--ng-brand)] cursor-pointer"
                  >
                    <Info className="w-3 h-3" />
                    <span>Show Info</span>
                  </button>
                )}

                {!trendsOpen && (
                  <button
                    type="button"
                    onClick={onOpenTrends}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--ng-card)] border border-[var(--ng-line)] text-xs font-semibold text-[var(--ng-sub)] hover:text-[var(--ng-brand)] cursor-pointer"
                  >
                    <TrendingUp className="w-3 h-3" />
                    <span>Show Trends</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    onClearSearch();
                    setInput("");
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--ng-sub)] hover:text-[var(--ng-brand)] whitespace-nowrap shrink-0 cursor-pointer ml-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Back to Home</span>
                </button>
              </div>
            </div>

            {/* Loading State (First Div uses the small Sparkle Animation GIF) */}
            {searchState.loading && (
              <div className="grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-5 items-start">
                <div className="space-y-4">
                  <div className="rounded-[16px] bg-[var(--ng-card)] p-5 border border-[var(--ng-line)] shadow-2xs">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="w-9 h-9 rounded-xl bg-white border border-[var(--ng-line)]/70 grid place-items-center overflow-hidden shrink-0 shadow-2xs">
                        <img
                          src={PUNTE_SPARKLE_ANIM_SRC}
                          alt="Searching..."
                          className="w-full h-full object-contain"
                        />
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
                      className="rounded-[16px] bg-[var(--ng-card)] p-5 border border-[var(--ng-line)] animate-pulse flex items-center justify-between gap-4"
                    >
                      <div className="flex-1 space-y-2.5">
                        <div className="h-3 bg-[var(--ng-fill)] rounded w-40" />
                        <div className="h-5 bg-[var(--ng-fill-2)] rounded w-3/4" />
                        <div className="h-3.5 bg-[var(--ng-fill)] rounded w-full" />
                      </div>
                      <div className="hidden sm:block w-[148px] h-[96px] rounded-xl bg-[var(--ng-fill)] shrink-0" />
                    </div>
                  ))}
                </div>

                <div className="rounded-[16px] bg-[var(--ng-card)] p-5 border border-[var(--ng-line)] animate-pulse space-y-3">
                  <div className="h-5 bg-[var(--ng-fill-2)] rounded w-2/3" />
                  <div className="h-3 bg-[var(--ng-fill)] rounded w-1/2" />
                  <div className="h-24 bg-[var(--ng-fill)] rounded w-full" />
                  <div className="h-3 bg-[var(--ng-fill)] rounded w-full" />
                </div>
              </div>
            )}

            {/* Error State */}
            {searchState.error && !searchState.loading && (
              <div className="rounded-[16px] bg-[var(--ng-card)] border border-[var(--ng-red)]/30 p-6 max-w-2xl">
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

            {/* Live Search Results Dashboard Content */}
            {resultsData && !searchState.loading && (
              <div className="grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-5 items-start">
                {/* LEFT MAIN COLUMN */}
                <div className="space-y-4 min-w-0">
              {/* Contextual SearLok Live Nepal Cards (shown alongside real web results when relevant) */}
              {isNepseQuery && (
                <div className="rounded-[12px] bg-[var(--ng-card)] p-4 sm:p-5 border border-[var(--ng-line)] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-[var(--ng-sub)]">
                      SearLok NEPSE Live · {nepseData.status} · {nepseData.asOf}
                    </div>
                    <div className="flex items-baseline gap-2.5 mt-1">
                      <span className="text-2xl font-extrabold text-[var(--ng-ink-strong)] tabular-nums">
                        {nepseData.index}
                      </span>
                      <span
                        className={`text-sm font-bold tabular-nums ${
                          nepseData.isUp ? "text-[var(--ng-up)]" : "text-[var(--ng-red)]"
                        }`}
                      >
                        {nepseData.isUp ? "▲" : "▼"} {nepseData.change}
                      </span>
                    </div>
                    {nepseData.liveSource && (
                      <div className="text-[11px] text-[var(--ng-sub)] mt-0.5">
                        Source: {nepseData.liveSource}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {onRefreshNepse && (
                      <button
                        type="button"
                        onClick={onRefreshNepse}
                        disabled={nepseLoading}
                        title="Refresh live NEPSE"
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-full bg-[var(--ng-fill)] hover:bg-[var(--ng-fill-2)] text-xs font-semibold text-[var(--ng-ink-strong)] cursor-pointer disabled:opacity-60"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${nepseLoading ? "animate-spin" : ""}`} />
                        <span>{nepseLoading ? "Updating" : "Refresh"}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onOpenTool("nepse")}
                      className="px-3.5 py-2 rounded-full bg-[var(--ng-fill)] hover:bg-[var(--ng-fill-2)] text-xs font-bold text-[var(--ng-ink-strong)] cursor-pointer shrink-0"
                    >
                      Open NEPSE Board
                    </button>
                  </div>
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

              {/* 1. Grounded Live Overview Card (Only shown on All / Nepal / Facts web views) */}
              {(searchTab === "All" || searchTab === "Nepal" || searchTab === "Facts") &&
                resultsData.directAnswer && (
                  <section className="rounded-[16px] bg-[var(--ng-card)] p-4 sm:p-5 border border-[var(--ng-line)] shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={PUNTE_AI_LOGO_SRC}
                          alt="SearLok AI"
                          loading="eager"
                          decoding="sync"
                          referrerPolicy="no-referrer"
                          className="w-8 h-8 rounded-full object-contain p-1 bg-white border border-[var(--ng-line)]/70 shrink-0 shadow-xs"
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

                    {highInfoMode && resultsData.knowledgePanel?.facts && resultsData.knowledgePanel.facts.length > 0 && (
                      <div className="mt-3.5 pt-3 border-t border-[var(--ng-line)] grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {resultsData.knowledgePanel.facts.slice(0, 6).map((fact) => (
                          <div
                            key={`ov-fact-${fact.label}`}
                            className="rounded-xl bg-[var(--ng-fill)]/75 px-3 py-2"
                          >
                            <div className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--ng-faint)]">
                              {fact.label}
                            </div>
                            <div className="text-xs font-semibold text-[var(--ng-ink-strong)] mt-0.5 line-clamp-2">
                              {fact.value}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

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

              {/* UNAVAILABLE / IN-DEVELOPMENT STATE + TOP TRENDING SEARCHES + QUICK ALTERNATIVE TABS */}
              {resultsData.webResults.length === 0 && (
                <section className="space-y-4">
                  <div className="rounded-[18px] bg-[var(--ng-card)] p-6 border border-[var(--ng-line)] shadow-[0_2px_12px_rgba(15,23,42,0.04)]">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                      <div className="w-12 h-12 rounded-2xl bg-[var(--ng-brand)]/10 text-[var(--ng-brand)] grid place-items-center shrink-0">
                        <AlertCircle className="w-6 h-6" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--ng-brand)]">
                          <span>Option Not Available Currently</span>
                        </div>
                        <h2 className="text-lg font-extrabold text-[var(--ng-ink-strong)] mt-0.5">
                          {lang === "ne"
                            ? `“${activeQuery}” का लागि ${searchTab} नतिजा हाल उपलब्ध छैन`
                            : `${searchTab} for “${activeQuery}” is not available currently`}
                        </h2>
                        <p className="text-sm text-[var(--ng-sub)] mt-1 leading-relaxed">
                          {resultsData.unavailableReason ||
                            "This option is currently in development and actively being built. Try exploring Search, Videos, News, or Images below."}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-[var(--ng-line)] flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-[var(--ng-sub)] mr-1">
                        Explore instead:
                      </span>
                      {(["All", "Videos", "News", "Images", "Shopping", "Maps"] as SearchTab[])
                        .filter((tabOpt) => tabOpt !== searchTab)
                        .map((tabOpt) => (
                          <button
                            key={tabOpt}
                            type="button"
                            onClick={() => setSearchTab(tabOpt)}
                            className="px-3.5 py-1.5 rounded-full bg-[var(--ng-fill)] hover:bg-[var(--ng-brand)] hover:text-white text-xs font-bold text-[var(--ng-ink-strong)] transition-colors cursor-pointer"
                          >
                            {tabOpt === "All" ? "Search Web" : tabOpt}
                          </button>
                        ))}
                    </div>
                  </div>

                  {/* Top Trending Searches shown directly when an option is unavailable */}
                  <div className="rounded-[18px] bg-[var(--ng-card)] p-5 border border-[var(--ng-line)]">
                    <div className="flex items-center justify-between gap-2 mb-3.5">
                      <h3 className="text-sm font-extrabold text-[var(--ng-ink-strong)] flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-[var(--ng-brand)]" />
                        <span>Top Trending Searches</span>
                      </h3>
                      <span className="text-[11px] text-[var(--ng-sub)]">Live Nepal &amp; World</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {nepalTrends.slice(0, 6).map((item, idx) => (
                        <button
                          key={`unavail-trend-${item.query}`}
                          type="button"
                          onClick={() => onSearchSubmit(item.query)}
                          className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-[var(--ng-fill)]/70 hover:bg-[var(--ng-fill)] text-left transition-colors cursor-pointer group"
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <span className="w-5 h-5 rounded-full bg-[var(--ng-card)] text-[11px] font-extrabold text-[var(--ng-brand)] grid place-items-center shrink-0">
                              {idx + 1}
                            </span>
                            <span className="text-xs font-bold text-[var(--ng-ink-strong)] group-hover:text-[var(--ng-brand)] truncate">
                              {item.query}
                            </span>
                          </span>
                          <span className="text-[11px] font-semibold text-[var(--ng-brand)] shrink-0">
                            {item.volume || item.badge}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </section>
              )}

              {/* DEDICATED IMAGES-ONLY VIEW */}
              {searchTab === "Images" && resultsData.webResults.length > 0 && (
                <section className="space-y-3">
                  <div className="flex items-center justify-between gap-2 px-1">
                    <h3 className="text-sm font-extrabold text-[var(--ng-ink-strong)] flex items-center gap-2">
                      <ImageIcon className="w-4 h-4 text-[var(--ng-brand)]" />
                      <span>Images for “{activeQuery}”</span>
                    </h3>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                    {resultsData.webResults
                      .filter((r) => r.image)
                      .map((imgRes, i) => (
                        <a
                          key={`img-grid-${imgRes.url}-${i}`}
                          href={imgRes.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group rounded-[14px] overflow-hidden bg-[var(--ng-card)] border border-[var(--ng-line)] hover:border-[var(--ng-brand)]/40 transition-all shadow-2xs flex flex-col"
                        >
                          <div className="aspect-[4/3] w-full overflow-hidden bg-[var(--ng-fill)]">
                            <img
                              src={imgRes.image}
                              alt={imgRes.title}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              onError={(e) => {
                                const card = e.currentTarget.closest("a") as HTMLElement | null;
                                if (card) card.style.display = "none";
                              }}
                            />
                          </div>
                          <div className="p-2.5">
                            <div className="text-xs font-bold text-[var(--ng-ink-strong)] line-clamp-1 group-hover:text-[var(--ng-brand)]">
                              {imgRes.title}
                            </div>
                            <div className="text-[11px] text-[var(--ng-sub)] truncate mt-0.5">
                              {imgRes.displayUrl}
                            </div>
                          </div>
                        </a>
                      ))}
                  </div>
                </section>
              )}

              {/* DEDICATED VIDEOS-ONLY VIEW */}
              {searchTab === "Videos" && resultsData.webResults.length > 0 && (
                <section className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2 px-1">
                    <h3 className="text-sm font-extrabold text-[var(--ng-ink-strong)] flex items-center gap-2">
                      <SquarePlay className="w-4 h-4 text-[var(--ng-brand)]" />
                      <span>Videos for “{activeQuery}”</span>
                    </h3>
                  </div>
                  <div className="space-y-3.5">
                    {resultsData.webResults.map((vid, idx) => (
                      <a
                        key={`vid-${vid.url}-${idx}`}
                        href={vid.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-[16px] bg-[var(--ng-card)] p-3.5 sm:p-4 border border-[var(--ng-line)] hover:border-[var(--ng-brand)]/45 shadow-[0_2px_10px_rgba(15,23,42,0.03)] transition-all group flex flex-col sm:flex-row gap-4 items-start"
                      >
                        <div className="relative w-full sm:w-[230px] aspect-video rounded-[12px] overflow-hidden bg-slate-900 shrink-0">
                          {vid.image && (
                            <img
                              src={vid.image}
                              alt={vid.title}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          )}
                          <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors grid place-items-center">
                            <span className="w-11 h-11 rounded-full bg-[var(--ng-brand)]/90 text-white grid place-items-center shadow-lg">
                              <SquarePlay className="w-5 h-5" />
                            </span>
                          </div>
                          {vid.duration && (
                            <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/80 text-white text-[11px] font-bold tabular-nums">
                              {vid.duration}
                            </span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-[11.5px] font-bold text-[var(--ng-brand)] flex items-center gap-2">
                            <span>{vid.channel || vid.source}</span>
                            {vid.views && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-[var(--ng-sub)] font-semibold">{vid.views} views</span>
                              </>
                            )}
                            {vid.date && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-[var(--ng-faint)] font-medium">{vid.date}</span>
                              </>
                            )}
                          </div>
                          <h3 className="text-[16px] sm:text-[17px] font-bold text-[var(--ng-ink-strong)] group-hover:text-[var(--ng-brand)] leading-snug mt-1">
                            {vid.title}
                          </h3>
                          <p className="text-[13px] text-[var(--ng-sub)] mt-1.5 line-clamp-2 leading-relaxed">
                            {vid.snippet}
                          </p>
                          <div className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-bold text-[var(--ng-brand)]">
                            <span>Watch video</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </div>
                        </div>
                      </a>
                    ))}
                  </div>
                </section>
              )}

              {/* DEDICATED SHOPPING-ONLY VIEW */}
              {searchTab === "Shopping" && resultsData.webResults.length > 0 && (
                <section className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2 px-1">
                    <h3 className="text-sm font-extrabold text-[var(--ng-ink-strong)] flex items-center gap-2">
                      <ShoppingBag className="w-4 h-4 text-[var(--ng-brand)]" />
                      <span>Shopping Results for “{activeQuery}”</span>
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                    {resultsData.webResults.map((prod, idx) => (
                      <a
                        key={`shop-${prod.url}-${idx}`}
                        href={prod.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-[16px] bg-[var(--ng-card)] overflow-hidden border border-[var(--ng-line)] hover:border-[var(--ng-brand)]/45 shadow-[0_2px_10px_rgba(15,23,42,0.03)] transition-all group flex flex-col"
                      >
                        <div className="aspect-square w-full bg-white overflow-hidden border-b border-[var(--ng-line)]/70">
                          {prod.image ? (
                            <img
                              src={prod.image}
                              alt={prod.title}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-contain p-3 group-hover:scale-105 transition-transform duration-300"
                            />
                          ) : (
                            <div className="w-full h-full grid place-items-center text-[var(--ng-faint)]">
                              <ShoppingBag className="w-10 h-10" />
                            </div>
                          )}
                        </div>
                        <div className="p-3.5 flex-1 flex flex-col justify-between gap-2">
                          <div>
                            <h3 className="text-[13.5px] font-bold text-[var(--ng-ink-strong)] group-hover:text-[var(--ng-brand)] line-clamp-2 leading-snug">
                              {prod.title}
                            </h3>
                            <div className="mt-1.5 flex items-baseline justify-between gap-2">
                              <span className="text-base font-extrabold text-[var(--ng-brand)] tabular-nums">
                                {prod.price || prod.date}
                              </span>
                              {prod.rating && (
                                <span className="text-xs font-bold text-amber-600 dark:text-amber-400">
                                  {prod.rating}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="pt-2 border-t border-[var(--ng-line)]/70 flex items-center justify-between gap-2 text-[11px] text-[var(--ng-sub)]">
                            <span className="truncate">{prod.seller || prod.source}</span>
                            <span className="font-bold text-[var(--ng-brand)] shrink-0 inline-flex items-center gap-0.5">
                              Shop <ExternalLink className="w-2.5 h-2.5" />
                            </span>
                          </div>
                        </div>
                      </a>
                    ))}
                  </div>
                </section>
              )}

              {/* DEDICATED MAPS-ONLY VIEW */}
              {searchTab === "Maps" && resultsData.webResults.length > 0 && (() => {
                const mapList = resultsData.mapLocations || [];
                const activePlace = mapList[selectedMapIdx] || mapList[0];
                const activeLat = activePlace?.lat ?? resultsData.webResults[0]?.lat ?? 27.7172;
                const activeLon = activePlace?.lon ?? resultsData.webResults[0]?.lon ?? 85.324;
                const bbox = activePlace?.bbox || [
                  activeLon - 0.04,
                  activeLat - 0.03,
                  activeLon + 0.04,
                  activeLat + 0.03,
                ];
                const embedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox[0]}%2C${bbox[1]}%2C${bbox[2]}%2C${bbox[3]}&layer=mapnik&marker=${activeLat}%2C${activeLon}`;

                return (
                  <section className="space-y-4">
                    <div className="rounded-[18px] overflow-hidden bg-[var(--ng-card)] border border-[var(--ng-line)] shadow-[0_2px_12px_rgba(15,23,42,0.04)]">
                      <div className="px-4 py-3 border-b border-[var(--ng-line)] flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <MapIcon className="w-4 h-4 text-[var(--ng-brand)] shrink-0" />
                          <span className="text-sm font-extrabold text-[var(--ng-ink-strong)] truncate">
                            {activePlace?.name || activeQuery} — Interactive Map
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <a
                            href={activePlace?.directionsUrl || `https://www.openstreetmap.org/directions?to=${activeLat}%2C${activeLon}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1 rounded-full bg-[var(--ng-brand)] text-white text-xs font-bold inline-flex items-center gap-1"
                          >
                            <span>Directions</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        </div>
                      </div>
                      <iframe
                        title={`Map of ${activePlace?.name || activeQuery}`}
                        src={embedUrl}
                        className="w-full h-[340px] border-0 bg-[var(--ng-fill)]"
                        loading="lazy"
                      />
                    </div>

                    <div className="space-y-2.5">
                      {resultsData.webResults.map((loc, idx) => {
                        const selected = idx === selectedMapIdx;
                        return (
                          <div
                            key={`map-loc-${loc.url}-${idx}`}
                            onClick={() => setSelectedMapIdx(idx)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") setSelectedMapIdx(idx);
                            }}
                            className={`rounded-[14px] p-4 border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                              selected
                                ? "bg-[#fff5f6] dark:bg-[var(--ng-brand)]/10 border-[var(--ng-brand)]/50"
                                : "bg-[var(--ng-card)] border-[var(--ng-line)] hover:border-[var(--ng-brand)]/35"
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="text-sm font-extrabold text-[var(--ng-ink-strong)] truncate">
                                {loc.title}
                              </div>
                              <div className="text-xs text-[var(--ng-sub)] mt-0.5 line-clamp-2">
                                {loc.snippet}
                              </div>
                            </div>
                            <a
                              href={loc.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="px-3 py-1.5 rounded-full bg-[var(--ng-fill)] hover:bg-[var(--ng-fill-2)] text-xs font-bold text-[var(--ng-brand)] shrink-0 inline-flex items-center gap-1"
                            >
                              <span>Open Map</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                );
              })()}

              {/* WEB & NEWS RESULTS CARDS (Only shown for All, News, Facts, Nepal — never mixed into Images/Videos/Shopping/Maps!) */}
              {(searchTab === "All" ||
                searchTab === "News" ||
                searchTab === "Facts" ||
                searchTab === "Nepal") &&
                resultsData.webResults.length > 0 && (
                  <section className="space-y-3.5">
                    {resultsData.webResults.map((res, idx) => {
                      const realThumb =
                        res.image ||
                        (idx === 0 && searchTab !== "News" && resultsData.knowledgePanel?.image
                          ? resultsData.knowledgePanel.image
                          : undefined);
                      const subtopics = getSubtopicsForResult(res.title, res.category);

                      return (
                        <article
                          key={`${res.url}-${idx}`}
                          className="rounded-[16px] bg-[var(--ng-card)] p-4 sm:p-5 border border-[var(--ng-line)] hover:border-[var(--ng-brand)]/35 shadow-[0_2px_10px_rgba(15,23,42,0.03)] transition-all"
                        >
                          <div className="flex flex-col sm:flex-row gap-4 items-start justify-between">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2 mb-1.5">
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <WebsiteLogo
                                    sourceDomain={res.sourceDomain}
                                    displayUrl={res.displayUrl}
                                    url={res.url}
                                    source={res.source}
                                  />
                                  <div className="min-w-0 leading-tight">
                                    <div className="text-[13px] font-bold text-[var(--ng-ink-strong)] truncate flex items-center gap-2">
                                      <span className="truncate">{res.source}</span>
                                      {res.date && searchTab === "News" && (
                                        <span className="text-[11px] font-semibold text-[var(--ng-brand)] shrink-0">
                                          · {res.date}
                                        </span>
                                      )}
                                    </div>
                                    <div className="text-[11.5px] text-[var(--ng-sub)] truncate flex items-center gap-1">
                                      <span className="truncate">
                                        {res.url.replace(/^https?:\/\//i, "").slice(0, 56)}
                                      </span>
                                      <MoreVertical className="w-3 h-3 text-[var(--ng-faint)] shrink-0" />
                                    </div>
                                  </div>
                                </div>
                              </div>

                              <a
                                href={res.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group block mt-1"
                              >
                                <h3 className="text-[18px] font-bold text-[#1a3fb8] dark:text-sky-400 group-hover:underline leading-snug">
                                  {res.title}
                                </h3>
                              </a>

                              <p className="text-[13.5px] text-[var(--ng-ink)] mt-1.5 leading-relaxed line-clamp-3">
                                {res.snippet}
                              </p>

                              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                                {subtopics.map((topic) => (
                                  <button
                                    key={topic}
                                    type="button"
                                    onClick={() => onSearchSubmit(`${activeQuery} ${topic}`)}
                                    className="px-2.5 py-0.5 rounded-full bg-[#eef3ff] dark:bg-sky-950/55 hover:bg-[#dfe9ff] dark:hover:bg-sky-900/60 text-[#1a3fb8] dark:text-sky-300 text-[11px] font-semibold transition-colors cursor-pointer"
                                  >
                                    {topic}
                                  </button>
                                ))}
                                <button
                                  type="button"
                                  onClick={() =>
                                    onOpenBhotu(`Summarize details about: ${res.title} (${activeQuery})`)
                                  }
                                  className="px-2.5 py-0.5 rounded-full bg-[var(--ng-fill)] hover:bg-[var(--ng-fill-2)] text-[var(--ng-brand)] text-[11px] font-semibold transition-colors cursor-pointer"
                                >
                                  Ask AI
                                </button>
                              </div>
                            </div>

                            <ResultThumbnail
                              src={realThumb}
                              alt={res.title}
                              href={res.url}
                            />
                          </div>
                        </article>
                      );
                    })}
                  </section>
                )}

              {/* 4. Expanded Live News Section (Only shown on All / Nepal web searches, never on News/Images/Videos/Shopping/Maps) */}
              {(searchTab === "All" || searchTab === "Nepal") && resultsData.topStories.length > 0 && (
                <section className="space-y-3.5 pt-2">
                  <div className="flex items-center justify-between gap-2 px-1">
                    <div className="flex items-center gap-2">
                      <Newspaper className="w-4 h-4 text-[var(--ng-brand)]" />
                      <h3 className="text-base font-extrabold text-[var(--ng-ink-strong)]">
                        Top Stories &amp; Live News Coverage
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
                  <div className="space-y-3">
                    {resultsData.topStories.slice(0, 8).map((story, idx) => (
                      <a
                        key={`full-story-${idx}`}
                        href={
                          story.url?.startsWith("http")
                            ? story.url
                            : `https://www.google.com/search?q=${encodeURIComponent(story.title)}`
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-[16px] bg-[var(--ng-card)] p-4 sm:p-5 border border-[var(--ng-line)] hover:border-[var(--ng-brand)]/45 shadow-[0_2px_10px_rgba(15,23,42,0.03)] transition-all group flex flex-col sm:flex-row items-start justify-between gap-4"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2.5 mb-2">
                            <WebsiteLogo
                              sourceDomain={story.sourceDomain}
                              url={story.url}
                              source={story.source}
                            />
                            <div className="flex items-center gap-2 text-xs text-[var(--ng-sub)] min-w-0">
                              <span className="font-bold text-[var(--ng-brand)] truncate">
                                {story.source}
                              </span>
                              {story.timeAgo && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="shrink-0 text-[var(--ng-faint)]">
                                    {story.timeAgo}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                          <h4 className="text-[16px] sm:text-[17px] font-bold text-[var(--ng-ink-strong)] group-hover:text-[var(--ng-brand)] leading-snug">
                            {story.title}
                          </h4>
                          {story.snippet && (
                            <p className="text-[13.5px] text-[var(--ng-sub)] mt-1.5 line-clamp-2 leading-relaxed">
                              {story.snippet}
                            </p>
                          )}
                          <div className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[var(--ng-brand)]">
                            <span>Read full story</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </div>
                        </div>

                        {story.image && story.image.startsWith("http") && (
                          <div className="w-full sm:w-[168px] h-[120px] sm:h-[112px] rounded-[12px] overflow-hidden bg-[var(--ng-fill)] border border-[var(--ng-line)]/70 shrink-0">
                            <img
                              src={story.image}
                              alt={story.title}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              onError={(e) => {
                                (e.currentTarget.parentElement as HTMLElement).style.display = "none";
                              }}
                            />
                          </div>
                        )}
                      </a>
                    ))}
                  </div>
                </section>
              )}

              {/* 4. People Also Ask (Only on All / Facts / Nepal web views) */}
              {(searchTab === "All" || searchTab === "Facts" || searchTab === "Nepal") &&
                resultsData.peopleAlsoAsk.length > 0 && (
                <section className="rounded-[16px] bg-[var(--ng-card)] border border-[var(--ng-line)] overflow-hidden">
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
                <section className="rounded-[16px] bg-[var(--ng-card)] p-5 border border-[var(--ng-line)]">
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

            {/* RIGHT SIDEBAR: SEARCH TRENDS + KNOWLEDGE INFORMATION + TODAY'S WEATHER */}
            <aside className="space-y-4 xl:sticky xl:top-[72px] xl:self-start">
              {/* Card 1: Search Trends (Closeable) */}
              {trendsOpen && (
                <div className="rounded-[16px] bg-[var(--ng-card)] p-4 sm:p-5 border border-[var(--ng-line)] shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <h3 className="text-[15px] font-extrabold text-[var(--ng-ink-strong)] flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-[var(--ng-brand)]" />
                      <span>Search Trends</span>
                    </h3>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onClearSearch();
                          setInput("");
                        }}
                        className="text-xs font-bold text-[var(--ng-brand)] hover:underline cursor-pointer"
                      >
                        See all →
                      </button>
                      <button
                        type="button"
                        onClick={onCloseTrends}
                        title="Close Search Trends"
                        aria-label="Close Search Trends"
                        className="w-6 h-6 rounded-full hover:bg-[var(--ng-fill)] text-[var(--ng-sub)] hover:text-[var(--ng-brand)] grid place-items-center transition-colors cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    {sidebarTrends.map((item, idx) => (
                      <button
                        key={item.query}
                        type="button"
                        onClick={() => onSearchSubmit(item.query)}
                        className="w-full flex items-center justify-between gap-2 text-left py-1 hover:bg-[var(--ng-fill)]/70 px-1.5 -mx-1.5 rounded-lg transition-colors cursor-pointer group"
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <span className="text-xs font-bold text-[var(--ng-sub)] w-3.5 tabular-nums shrink-0">
                            {idx + 1}
                          </span>
                          <span className="text-[13px] font-semibold text-[var(--ng-ink-strong)] group-hover:text-[var(--ng-brand)] truncate">
                            {item.query}
                          </span>
                        </span>
                        <span className="text-[11.5px] font-bold text-[var(--ng-brand)] shrink-0 tabular-nums">
                          ↑ {item.volume || item.badge}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Card 2: High Info / Knowledge Information Card (Real SearLok Logo, No Flag/Dhaka) */}
              {infoCardOpen && (
                <div className="relative overflow-hidden rounded-[16px] bg-[var(--ng-card)] p-4 sm:p-5 border border-[var(--ng-line)] shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
                  <div className="relative z-10">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <h3 className="text-[14px] font-extrabold text-[var(--ng-ink-strong)] flex items-center gap-2 min-w-0">
                        <img
                          src={SEARLOK_LOGO_SRC}
                          alt="SearLok"
                          loading="eager"
                          decoding="sync"
                          referrerPolicy="no-referrer"
                          className="w-5 h-5 rounded-full object-cover bg-white shrink-0 shadow-2xs"
                        />
                        <span className="truncate">
                          {isNepalQuery || !resultsData.knowledgePanel
                            ? "Nepal Information"
                            : `${resultsData.knowledgePanel.title} Info`}
                        </span>
                      </h3>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onToggleHighInfo()}
                          title={highInfoMode ? "Standard Info" : "Show High Info"}
                          className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold transition-colors cursor-pointer ${
                            highInfoMode
                              ? "bg-[var(--ng-brand)] text-white"
                              : "bg-[var(--ng-fill)] text-[var(--ng-sub)] hover:text-[var(--ng-brand)]"
                          }`}
                        >
                          {highInfoMode ? "High Info" : "More Info"}
                        </button>
                        <button
                          type="button"
                          onClick={onCloseInfoCard}
                          title="Close Info"
                          aria-label="Close Info"
                          className="w-6 h-6 rounded-full hover:bg-[var(--ng-fill)] text-[var(--ng-sub)] hover:text-[var(--ng-brand)] grid place-items-center transition-colors cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="text-xl font-extrabold text-[var(--ng-ink-strong)] leading-tight">
                          {isNepalQuery || !resultsData.knowledgePanel
                            ? "Nepal"
                            : resultsData.knowledgePanel.title}
                        </div>
                        <div className="text-xs font-semibold text-[var(--ng-sub)] mt-0.5">
                          {isNepalQuery || !resultsData.knowledgePanel
                            ? "नेपाल · Federal Democratic Republic"
                            : resultsData.knowledgePanel.subtitle || "Knowledge Overview"}
                        </div>

                        {resultsData.knowledgePanel?.description && !isNepalQuery ? (
                          <p
                            className={`text-xs text-[var(--ng-ink)] mt-2 leading-relaxed ${
                              highInfoMode ? "" : "line-clamp-3"
                            }`}
                          >
                            {resultsData.knowledgePanel.description}
                          </p>
                        ) : (
                          <div className="mt-2.5 space-y-1 text-xs text-[var(--ng-ink)]">
                            <div>
                              <strong className="text-[var(--ng-ink-strong)]">Capital:</strong>{" "}
                              Kathmandu
                            </div>
                            <div>
                              <strong className="text-[var(--ng-ink-strong)]">Currency:</strong>{" "}
                              Nepalese Rupee (NPR)
                            </div>
                            <div>
                              <strong className="text-[var(--ng-ink-strong)]">Time Zone:</strong>{" "}
                              NPT (UTC+5:45)
                            </div>
                            {highInfoMode && (
                              <>
                                <div>
                                  <strong className="text-[var(--ng-ink-strong)]">Official Language:</strong>{" "}
                                  Nepali
                                </div>
                                <div>
                                  <strong className="text-[var(--ng-ink-strong)]">Highest Peak:</strong>{" "}
                                  Mount Everest (8,848.86 m)
                                </div>
                                <div>
                                  <strong className="text-[var(--ng-ink-strong)]">Calendar:</strong>{" "}
                                  {cal.bsFull}
                                </div>
                              </>
                            )}
                          </div>
                        )}
                      </div>

                      {resultsData.knowledgePanel?.image ? (
                        <img
                          src={resultsData.knowledgePanel.image}
                          alt={resultsData.knowledgePanel.title}
                          referrerPolicy="no-referrer"
                          className="w-16 h-16 rounded-xl object-cover border border-[var(--ng-line)] shrink-0 bg-[var(--ng-fill)]"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-2xl bg-[var(--ng-fill)] border border-[var(--ng-line)] p-2.5 grid place-items-center shrink-0">
                          <img
                            src={SEARLOK_LOGO_SRC}
                            alt="SearLok"
                            loading="eager"
                            decoding="sync"
                            referrerPolicy="no-referrer"
                            className="w-full h-full rounded-full object-cover"
                          />
                        </div>
                      )}
                    </div>

                    {highInfoMode &&
                      !isNepalQuery &&
                      resultsData.knowledgePanel?.facts &&
                      resultsData.knowledgePanel.facts.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-[var(--ng-line)] space-y-1.5">
                          {resultsData.knowledgePanel.facts.map((fact) => (
                            <div
                              key={`kp-fact-${fact.label}`}
                              className="flex items-baseline justify-between gap-2 text-xs"
                            >
                              <span className="font-semibold text-[var(--ng-sub)] shrink-0">
                                {fact.label}:
                              </span>
                              <span className="font-medium text-[var(--ng-ink-strong)] text-right truncate">
                                {fact.value}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                    <div className="mt-3 pt-2.5 border-t border-[var(--ng-line)] flex items-center justify-between gap-2">
                      <span className="text-[11px] text-[var(--ng-faint)]">
                        {resultsData.webResults.length} verified sources
                      </span>
                      {resultsData.knowledgePanel?.officialUrl?.startsWith("http") ? (
                        <a
                          href={resultsData.knowledgePanel.officialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-bold text-[var(--ng-brand)] hover:underline shrink-0"
                        >
                          View more →
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={onGoDiscover}
                          className="text-xs font-bold text-[var(--ng-brand)] hover:underline shrink-0 cursor-pointer"
                        >
                          View more →
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Card 3: Today's Weather + Live Patro */}
              <div className="rounded-[16px] bg-[var(--ng-card)] p-4 sm:p-5 border border-[var(--ng-line)] shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h3 className="text-[14px] font-extrabold text-[var(--ng-ink-strong)] flex items-center gap-2">
                    <WxIcon className="w-4 h-4 text-amber-500" />
                    <span>Today&apos;s Weather</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => onOpenTool("weather")}
                    className="text-xs font-bold text-[var(--ng-brand)] hover:underline cursor-pointer"
                  >
                    View details →
                  </button>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <div className="w-14 h-14 rounded-2xl bg-sky-50 dark:bg-sky-950/40 grid place-items-center shrink-0">
                    <WxIcon className="w-8 h-8 text-sky-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-[var(--ng-ink-strong)]">
                      {selectedCity.city}
                    </div>
                    <div className="text-2xl font-extrabold text-[var(--ng-ink-strong)] tabular-nums leading-tight">
                      {selectedCity.temp}°C
                    </div>
                    <div className="text-xs text-[var(--ng-sub)]">{selectedCity.condition}</div>
                  </div>
                  <div className="text-right text-xs font-semibold tabular-nums space-y-1 shrink-0">
                    <div className="text-[var(--ng-brand)]">↑ {selectedCity.temp + 4}°</div>
                    <div className="text-sky-600 dark:text-sky-400">↓ {Math.max(1, selectedCity.temp - 5)}°</div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenTool("patro")}
                  className="mt-3 pt-3 w-full border-t border-[var(--ng-line)] flex items-center justify-between gap-2 text-left text-xs cursor-pointer group"
                >
                  <span className="font-semibold text-[var(--ng-sub)] group-hover:text-[var(--ng-brand)] truncate">
                    {lang === "ne" ? cal.bsShortNe : cal.bsShort} · {lang === "ne" ? cal.specialToday.titleNe : cal.specialToday.title}
                  </span>
                  <span className="font-bold text-[var(--ng-brand)] shrink-0">Patro</span>
                </button>
              </div>
            </aside>
          </div>
        )}
          </div>
        </div>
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

  const handleHomepageSidebarTab = (tab: SidebarTabId) => {
    const q = input.trim();
    if (q) {
      pendingTabRef.current = tab;
      onSearchSubmit(q, tab);
      return;
    }
    if (tab === "All") {
      inputRef.current?.focus();
      setIconHubOpen(true);
      return;
    }
    const defaultQueries: Record<SidebarTabId, string> = {
      All: "Nepal",
      News: "Nepal latest news",
      Videos: "Nepal cricket highlights",
      Images: "Himalayas Nepal",
      Shopping: "Gold price Nepal",
      Maps: "Kathmandu Nepal",
      Facts: "Mount Everest",
      Nepal: "Nepal",
    };
    pendingTabRef.current = tab;
    onSearchSubmit(defaultQueries[tab], tab);
  };

  return (
    <main
      className={`relative min-h-[calc(100dvh-130px)] flex flex-col items-center justify-start pt-[max(44px,calc(16dvh-30px))] px-4 sm:px-6 pb-6 text-center overflow-x-clip ${
        sidebarOpen ? "lg:pl-[104px]" : ""
      }`}
    >
      {/* Top Himalayan Mountains Watercolor Crown */}
      <NepalTopMountains subtle />

      {/* Left Vertical Blush Sidebar Rail (closeable & reopenable) */}
      {sidebarOpen ? (
        <div className="hidden lg:block fixed left-3 xl:left-5 top-[72px] z-20">
          <NepalSearchSidebar
            activeTab="Home"
            onHome={() => {
              setInput("");
              setIsOpen(false);
              setIconHubOpen(false);
              onClearSearch();
            }}
            onSelectTab={handleHomepageSidebarTab}
            onClose={onCloseSidebar}
          />
        </div>
      ) : (
        <button
          type="button"
          onClick={onOpenSidebar}
          title="Open sidebar"
          aria-label="Open sidebar"
          className="hidden lg:inline-flex fixed left-3 top-[72px] z-20 items-center gap-1.5 px-3 py-2 rounded-full bg-[var(--ng-card)] border border-[var(--ng-line)] shadow-md text-xs font-bold text-[var(--ng-ink-strong)] hover:text-[var(--ng-brand)] cursor-pointer transition-colors"
        >
          <PanelLeftOpen className="w-4 h-4 text-[var(--ng-brand)]" />
          <span>Sidebar</span>
        </button>
      )}

      <button
        type="button"
        onClick={() => {
          setInput("");
          setIsOpen(false);
          setIconHubOpen(false);
          onClearSearch();
        }}
        className="relative z-10 mb-6 cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--ng-brand)] rounded-xl px-2 py-1"
        aria-label="SearLok Home"
      >
        <NiguroLogo size="lg" />
      </button>

      {/* Main Search Input */}
      <form
        ref={formRef}
        onSubmit={submit}
        role="search"
        className={`relative z-20 w-full max-w-[660px] bg-[var(--ng-card)] text-left transition-shadow ${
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
            ref={inputRef}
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
              onClick={() => onToggleHighInfo()}
              title={highInfoMode ? "High Info Mode On" : "Show High Info details when searching"}
              aria-pressed={highInfoMode}
              className={`inline-flex items-center gap-1 px-2.5 h-8 rounded-full text-xs font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                highInfoMode
                  ? "bg-[var(--ng-brand)] text-white shadow-xs"
                  : "bg-[var(--ng-fill)] text-[var(--ng-sub)] hover:text-[var(--ng-brand)]"
              }`}
            >
              <Info className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">High Info</span>
            </button>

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
                src={PUNTE_AI_LOGO_SRC}
                alt="PUNTE (पुन्टे)"
                loading="eager"
                decoding="sync"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain p-1 bg-white"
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
                  onToggleHighInfo(true);
                  onSearchSubmit(trimmedInput);
                }}
                className="w-full px-5 py-2 flex items-center justify-between text-left text-sm font-semibold text-[var(--ng-ink-strong)] hover:bg-[var(--ng-fill)] cursor-pointer"
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Info className="w-4 h-4 text-[var(--ng-brand)] shrink-0" />
                  <span className="truncate">Show High Info for “{trimmedInput}”</span>
                </span>
                <span className="text-xs font-normal text-[var(--ng-sub)] shrink-0 ml-2">
                  Detailed facts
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
                    src={PUNTE_AI_LOGO_SRC}
                    alt="PUNTE"
                    loading="eager"
                    decoding="sync"
                    className="w-4 h-4 rounded-full object-contain p-[1px] bg-white shrink-0"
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
          <span>NEPSE {nepseData.index}</span>
          <span
            className={`font-bold ${
              nepseData.isUp ? "text-[var(--ng-up)]" : "text-[var(--ng-red)]"
            }`}
          >
            {nepseData.isUp ? "▲" : "▼"} {nepseData.changePct}
          </span>
        </button>
      </div>

      {/* ALL TOP TRENDING SEARCHES SHOWCASE CARD (Closeable) */}
      {trendsOpen ? (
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

              <button
                type="button"
                onClick={onCloseTrends}
                title="Close Search Trends"
                aria-label="Close Search Trends"
                className="w-9 h-9 rounded-full bg-[var(--ng-fill)] hover:bg-[var(--ng-fill-2)] border border-[var(--ng-line)] text-[var(--ng-sub)] hover:text-[var(--ng-brand)] grid place-items-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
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
      ) : (
        <button
          type="button"
          onClick={onOpenTrends}
          className="mt-6 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--ng-card)] border border-[var(--ng-line)] shadow-xs text-xs font-bold text-[var(--ng-ink-strong)] hover:text-[var(--ng-brand)] cursor-pointer transition-colors"
        >
          <TrendingUp className="w-3.5 h-3.5 text-[var(--ng-brand)]" />
          <span>Show Search Trends</span>
        </button>
      )}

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
            src={PUNTE_AI_LOGO_SRC}
            alt="PUNTE (पुन्टे)"
            className="w-4 h-4 rounded-full object-contain p-[1px] bg-white"
          />
          <span>{t.askBhotu}</span>
        </button>
      </div>
    </main>
  );
};
