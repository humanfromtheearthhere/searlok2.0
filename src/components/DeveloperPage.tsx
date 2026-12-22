import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Check,
  Code2,
  Copy,
  Globe,
  Home,
  Moon,
  Play,
  Search,
  Sun,
  Terminal,
} from "lucide-react";
import { NiguroLogo } from "./NiguroLogo";

interface DeveloperPageProps {
  darkMode: boolean;
  onToggleDark: () => void;
  onGoHome: () => void;
  onGoDiscover: () => void;
  onOpenAuth: () => void;
  onTrySearch: (query: string) => void;
}

type EndpointId = "search" | "nepse" | "weather" | "trending" | "news" | "ai";
type SnippetLang = "curl" | "javascript";

interface ApiParam {
  name: string;
  location: "body" | "query";
  type: string;
  required: boolean;
  description: string;
}

interface EndpointSpec {
  id: EndpointId;
  method: "GET" | "POST";
  path: string;
  title: string;
  summary: string;
  params: ApiParam[];
  defaultInput: string;
  inputLabel: string;
  inputPlaceholder: string;
  buildRequest: (origin: string, input: string) => {
    url: string;
    init: RequestInit;
    curl: string;
    js: string;
  };
}

const ENDPOINTS: EndpointSpec[] = [
  {
    id: "search",
    method: "POST",
    path: "/api/search",
    title: "Multi-Tab Web Search",
    summary:
      "Search across live web results, Nepal news, videos, images, maps, shopping, and facts in English or Nepali.",
    params: [
      {
        name: "query",
        location: "body",
        type: "string",
        required: true,
        description: "Search phrase to run through SearLok.",
      },
      {
        name: "tab",
        location: "body",
        type: "string",
        required: false,
        description: "All, News, Videos, Images, Shopping, Maps, Facts, or Nepal.",
      },
      {
        name: "lang",
        location: "body",
        type: "string",
        required: false,
        description: '"en" (default) or "ne" for Nepali responses.',
      },
    ],
    defaultInput: "Mount Everest Nepal",
    inputLabel: "Search query",
    inputPlaceholder: "e.g. Kathmandu weather, NEPSE today",
    buildRequest: (origin, input) => {
      const q = input.trim() || "Mount Everest Nepal";
      const body = JSON.stringify({ query: q, tab: "All", lang: "en" }, null, 2);
      return {
        url: "/api/search",
        init: {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body,
        },
        curl: `curl -X POST "${origin}/api/search" \\\n  -H "Content-Type: application/json" \\\n  -d '${JSON.stringify({ query: q, tab: "All", lang: "en" })}'`,
        js: `const res = await fetch("${origin}/api/search", {\n  method: "POST",\n  headers: { "Content-Type": "application/json" },\n  body: JSON.stringify({ query: ${JSON.stringify(q)}, tab: "All", lang: "en" }),\n});\nconst data = await res.json();`,
      };
    },
  },
  {
    id: "nepse",
    method: "GET",
    path: "/api/nepse",
    title: "Live NEPSE Market Data",
    summary:
      "Retrieve the live NEPSE index, daily change, turnover, shares traded, breadth counts, and top gainers/losers.",
    params: [
      {
        name: "refresh",
        location: "query",
        type: "string",
        required: false,
        description: 'Pass "1" to bypass the short server cache.',
      },
    ],
    defaultInput: "",
    inputLabel: "Query string (optional)",
    inputPlaceholder: "refresh=1",
    buildRequest: (origin, input) => {
      const qs = input.trim().replace(/^\?/, "");
      const path = qs ? `/api/nepse?${qs}` : "/api/nepse";
      return {
        url: path,
        init: { method: "GET" },
        curl: `curl "${origin}${path}"`,
        js: `const res = await fetch("${origin}${path}");\nconst { nepse } = await res.json();`,
      };
    },
  },
  {
    id: "weather",
    method: "GET",
    path: "/api/weather",
    title: "Nepal Cities Weather",
    summary:
      "Current temperature, humidity, feels-like readings, sunrise, and sunset across major Nepal cities.",
    params: [],
    defaultInput: "",
    inputLabel: "No parameters required",
    inputPlaceholder: "Ready to execute",
    buildRequest: (origin) => ({
      url: "/api/weather",
      init: { method: "GET" },
      curl: `curl "${origin}/api/weather"`,
      js: `const res = await fetch("${origin}/api/weather");\nconst { cities } = await res.json();`,
    }),
  },
  {
    id: "trending",
    method: "GET",
    path: "/api/trending",
    title: "Live Trending Searches",
    summary:
      "Real-time trending topics across Nepal and worldwide with categories and headline context.",
    params: [
      {
        name: "refresh",
        location: "query",
        type: "string",
        required: false,
        description: 'Pass "1" to request fresh trend feeds.',
      },
    ],
    defaultInput: "",
    inputLabel: "Query string (optional)",
    inputPlaceholder: "refresh=1",
    buildRequest: (origin, input) => {
      const qs = input.trim().replace(/^\?/, "");
      const path = qs ? `/api/trending?${qs}` : "/api/trending";
      return {
        url: path,
        init: { method: "GET" },
        curl: `curl "${origin}${path}"`,
        js: `const res = await fetch("${origin}${path}");\nconst { nepal, global } = await res.json();`,
      };
    },
  },
  {
    id: "news",
    method: "GET",
    path: "/api/news",
    title: "Nepal & Regional News",
    summary:
      "Latest news stories from Nepal with optional keyword filtering and refresh controls.",
    params: [
      {
        name: "q",
        location: "query",
        type: "string",
        required: false,
        description: "Optional topic or keyword filter.",
      },
      {
        name: "refresh",
        location: "query",
        type: "string",
        required: false,
        description: 'Pass "1" to bypass cache.',
      },
    ],
    defaultInput: "technology",
    inputLabel: "Filter keyword (q)",
    inputPlaceholder: "e.g. economy, cricket, kathmandu",
    buildRequest: (origin, input) => {
      const q = input.trim();
      const path = q ? `/api/news?q=${encodeURIComponent(q)}` : "/api/news";
      return {
        url: path,
        init: { method: "GET" },
        curl: `curl "${origin}${path}"`,
        js: `const res = await fetch("${origin}${path}");\nconst { stories } = await res.json();`,
      };
    },
  },
  {
    id: "ai",
    method: "POST",
    path: "/api/ai",
    title: "PUNTE AI Assistant",
    summary:
      "Generate grounded answers in English or Nepali using SearLok's assistant endpoint (also aliased at /api/bhotu).",
    params: [
      {
        name: "query",
        location: "body",
        type: "string",
        required: true,
        description: "Question or prompt for PUNTE AI.",
      },
      {
        name: "lang",
        location: "body",
        type: "string",
        required: false,
        description: '"en" (default) or "ne".',
      },
    ],
    defaultInput: "What is today's date in Nepal?",
    inputLabel: "Prompt",
    inputPlaceholder: "Ask PUNTE something...",
    buildRequest: (origin, input) => {
      const q = input.trim() || "Namaste";
      const body = JSON.stringify({ query: q, lang: "en" }, null, 2);
      return {
        url: "/api/ai",
        init: {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body,
        },
        curl: `curl -X POST "${origin}/api/ai" \\\n  -H "Content-Type: application/json" \\\n  -d '${JSON.stringify({ query: q, lang: "en" })}'`,
        js: `const res = await fetch("${origin}/api/ai", {\n  method: "POST",\n  headers: { "Content-Type": "application/json" },\n  body: JSON.stringify({ query: ${JSON.stringify(q)}, lang: "en" }),\n});\nconst { answer, sources } = await res.json();`,
      };
    },
  },
];

const URL_PARAMS = [
  {
    param: "q",
    example: "/?q=pokhara+weather",
    desc: "Opens SearLok directly with that search query executed.",
  },
  {
    param: "tab",
    example: "/?q=nepal+news&tab=News",
    desc: "Selects All, News, Videos, Images, Shopping, Maps, Facts, or Nepal.",
  },
  {
    param: "/developer",
    example: "developer.searlok.tld or /developer",
    desc: "Loads the SearLok Developers portal directly.",
  },
  {
    param: "/discover",
    example: "/discover",
    desc: "Opens the Nepal portal dashboard with live NEPSE, Patro, and weather.",
  },
];

export const DeveloperPage: React.FC<DeveloperPageProps> = ({
  darkMode,
  onToggleDark,
  onGoHome,
  onGoDiscover,
  onOpenAuth,
  onTrySearch,
}) => {
  const [selectedId, setSelectedId] = useState<EndpointId>("nepse");
  const [paramInput, setParamInput] = useState<string>(
    ENDPOINTS.find((e) => e.id === "nepse")?.defaultInput ?? ""
  );
  const [snippetLang, setSnippetLang] = useState<SnippetLang>("curl");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [responseStatus, setResponseStatus] = useState<number | null>(null);
  const [responseTimeMs, setResponseTimeMs] = useState<number | null>(null);
  const [responseBody, setResponseBody] = useState<string>("");
  const [responseError, setResponseError] = useState<string | null>(null);

  const origin = useMemo(() => {
    if (typeof window === "undefined") return "https://searlok.cc.cd";
    return window.location.origin;
  }, []);

  const displayHost = useMemo(() => {
    if (typeof window === "undefined") return "developer.searlok.tld";
    const host = window.location.hostname.toLowerCase();
    if (host.startsWith("developer.") || host.startsWith("dev.")) return host;
    return "developer.searlok.tld";
  }, []);

  const activeEndpoint =
    ENDPOINTS.find((e) => e.id === selectedId) || ENDPOINTS[0];

  const built = useMemo(
    () => activeEndpoint.buildRequest(origin, paramInput),
    [activeEndpoint, origin, paramInput]
  );

  const handleSelectEndpoint = (ep: EndpointSpec) => {
    setSelectedId(ep.id);
    setParamInput(ep.defaultInput);
    setResponseStatus(null);
    setResponseTimeMs(null);
    setResponseBody("");
    setResponseError(null);
  };

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((curr) => (curr === key ? null : curr));
      }, 1800);
    } catch {
      // Ignore clipboard denials in restricted contexts
    }
  };

  const handleRunRequest = async () => {
    setLoading(true);
    setResponseError(null);
    setResponseStatus(null);
    setResponseTimeMs(null);
    const started = performance.now();
    try {
      const res = await fetch(built.url, built.init);
      const elapsed = Math.round(performance.now() - started);
      setResponseStatus(res.status);
      setResponseTimeMs(elapsed);
      const text = await res.text();
      try {
        const parsed = JSON.parse(text);
        const pretty = JSON.stringify(parsed, null, 2);
        setResponseBody(
          pretty.length > 6000
            ? `${pretty.slice(0, 6000)}\n... (truncated for preview)`
            : pretty
        );
      } catch {
        setResponseBody(text.slice(0, 4000));
      }
      if (!res.ok) {
        setResponseError(`Request returned HTTP ${res.status}`);
      }
    } catch (err) {
      setResponseError(
        err instanceof Error ? err.message : "Network request failed."
      );
    } finally {
      setLoading(false);
    }
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-dvh flex flex-col bg-[var(--ng-canvas)] text-[var(--ng-ink)] transition-colors duration-200">
      {/* Clean 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 h-[56px] bg-[var(--ng-card)]/95 backdrop-blur-md border-b border-[var(--ng-line)]">
        <div className="max-w-[1280px] h-full mx-auto px-4 sm:px-6 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={onGoHome}
            aria-label="SearLok Home"
            className="inline-flex items-center cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ng-brand)] rounded-lg"
          >
            <NiguroLogo size="sm" />
          </button>

          <nav
            aria-label="Developer navigation"
            className="hidden md:flex items-center gap-6 text-[13.5px] font-medium text-[var(--ng-sub)]"
          >
            <button
              type="button"
              onClick={() => scrollToSection("overview")}
              className="hover:text-[var(--ng-ink-strong)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("explorer")}
              className="hover:text-[var(--ng-ink-strong)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Explorer
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("endpoints")}
              className="hover:text-[var(--ng-ink-strong)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Endpoints
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("search-urls")}
              className="hover:text-[var(--ng-ink-strong)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Search URLs
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleDark}
              aria-label={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              title={darkMode ? "Light mode" : "Dark mode"}
              className="w-9 h-9 rounded-full grid place-items-center text-[var(--ng-sub)] hover:text-[var(--ng-brand)] hover:bg-[var(--ng-fill)] transition-colors cursor-pointer shrink-0"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--ng-brand)] hover:bg-[var(--ng-brand-hover)] text-white text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Home className="w-3.5 h-3.5" />
              <span>SearLok Home</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 flex gap-10">
        {/* Left Documentation Sidebar */}
        <aside className="hidden lg:block w-[224px] shrink-0 pt-8 pb-16">
          <div className="sticky top-[80px] space-y-6">
            <div className="space-y-1">
              <div className="px-2.5 pb-1.5 text-[12px] font-semibold text-[var(--ng-faint)]">
                Documentation
              </div>
              <button
                type="button"
                onClick={() => scrollToSection("overview")}
                className="w-full text-left px-2.5 py-1.5 rounded-md text-[13.5px] font-medium text-[var(--ng-ink)] hover:bg-[var(--ng-fill)] transition-colors cursor-pointer flex items-center gap-2"
              >
                <BookOpen className="w-3.5 h-3.5 text-[var(--ng-sub)] shrink-0" />
                <span>Introduction</span>
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("explorer")}
                className="w-full text-left px-2.5 py-1.5 rounded-md text-[13.5px] font-medium text-[var(--ng-ink)] hover:bg-[var(--ng-fill)] transition-colors cursor-pointer flex items-center gap-2"
              >
                <Terminal className="w-3.5 h-3.5 text-[var(--ng-sub)] shrink-0" />
                <span>Live Explorer</span>
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("search-urls")}
                className="w-full text-left px-2.5 py-1.5 rounded-md text-[13.5px] font-medium text-[var(--ng-ink)] hover:bg-[var(--ng-fill)] transition-colors cursor-pointer flex items-center gap-2"
              >
                <Globe className="w-3.5 h-3.5 text-[var(--ng-sub)] shrink-0" />
                <span>URL Parameters</span>
              </button>
            </div>

            <div className="space-y-1 pt-4 border-t border-[var(--ng-line)]">
              <div className="px-2.5 pb-1.5 text-[12px] font-semibold text-[var(--ng-faint)]">
                API Reference
              </div>
              {ENDPOINTS.map((ep) => {
                const active = ep.id === selectedId;
                return (
                  <button
                    key={ep.id}
                    type="button"
                    onClick={() => {
                      handleSelectEndpoint(ep);
                      scrollToSection("explorer");
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-md text-[13px] transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                      active
                        ? "bg-[var(--ng-tile)] text-[var(--ng-brand)] font-semibold"
                        : "text-[var(--ng-ink)] hover:bg-[var(--ng-fill)]"
                    }`}
                  >
                    <span className="truncate font-mono text-[12px]">
                      {ep.path}
                    </span>
                    <span
                      className={`text-[10.5px] font-mono font-semibold shrink-0 ${
                        ep.method === "POST"
                          ? "text-[var(--ng-brand)]"
                          : "text-emerald-600 dark:text-emerald-400"
                      }`}
                    >
                      {ep.method}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="pt-4 border-t border-[var(--ng-line)] space-y-1">
              <button
                type="button"
                onClick={onGoDiscover}
                className="w-full text-left px-2.5 py-1.5 rounded-md text-[13px] font-medium text-[var(--ng-sub)] hover:text-[var(--ng-brand)] hover:bg-[var(--ng-fill)] transition-colors cursor-pointer flex items-center justify-between"
              >
                <span>Discover Portal</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={onOpenAuth}
                className="w-full text-left px-2.5 py-1.5 rounded-md text-[13px] font-medium text-[var(--ng-sub)] hover:text-[var(--ng-brand)] hover:bg-[var(--ng-fill)] transition-colors cursor-pointer flex items-center justify-between"
              >
                <span>SearLok Account</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </aside>

        {/* Main Content Viewport */}
        <main className="flex-1 min-w-0 py-8 sm:py-10 space-y-12">
          {/* Overview / Breadcrumb Hero */}
          <section id="overview" className="space-y-5 scroll-mt-20">
            <div className="flex flex-wrap items-center gap-2 text-[12.5px] text-[var(--ng-sub)]">
              <button
                type="button"
                onClick={onGoHome}
                className="inline-flex items-center gap-1 hover:text-[var(--ng-brand)] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>SearLok</span>
              </button>
              <span aria-hidden="true">/</span>
              <span className="font-mono text-[var(--ng-ink-strong)]">
                {displayHost}
              </span>
              <span aria-hidden="true">·</span>
              <span>JSON HTTP APIs</span>
            </div>

            <div className="space-y-3 max-w-3xl">
              <h1 className="font-ng-head text-[clamp(2rem,3.4vw,2.75rem)] font-bold tracking-tight leading-[1.12] text-[var(--ng-ink-strong)] [text-wrap:balance]">
                SearLok Developers
              </h1>
              <p className="text-[15.5px] leading-[1.65] text-[var(--ng-ink)]">
                Integrate Nepal’s search engine directly into your web apps,
                scripts, and browser extensions. Query live web search, NEPSE
                market data, weather, trending searches, news, and PUNTE AI over
                standard JSON endpoints.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => scrollToSection("explorer")}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[var(--ng-brand)] hover:bg-[var(--ng-brand-hover)] text-white text-[13.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Try Live Explorer</span>
              </button>
              <button
                type="button"
                onClick={() => onTrySearch("Nepal news today")}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[var(--ng-card)] hover:bg-[var(--ng-fill)] border border-[var(--ng-line)] text-[var(--ng-ink-strong)] text-[13.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Search className="w-3.5 h-3.5 text-[var(--ng-brand)]" />
                <span>Test Search Query</span>
              </button>
            </div>

            {/* Clean Base URL Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--ng-line)] text-[13px]">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span className="text-[var(--ng-sub)]">Base URL</span>
                <code className="font-mono font-medium text-[var(--ng-ink-strong)] break-all">
                  {origin}/api
                </code>
              </div>
              <button
                type="button"
                onClick={() => handleCopy("base-url", `${origin}/api`)}
                className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[var(--ng-brand)] hover:underline cursor-pointer whitespace-nowrap shrink-0"
              >
                {copiedKey === "base-url" ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Base URL</span>
                  </>
                )}
              </button>
            </div>
          </section>

          {/* Interactive Live API Explorer */}
          <section
            id="explorer"
            className="space-y-4 pt-8 border-t border-[var(--ng-line)] scroll-mt-20"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <h2 className="font-ng-head text-[22px] font-bold text-[var(--ng-ink-strong)] tracking-tight">
                  Interactive API Explorer
                </h2>
                <p className="text-[13.5px] text-[var(--ng-sub)] mt-1">
                  Send real requests to your running SearLok server and inspect
                  the live JSON payload.
                </p>
              </div>
              <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[var(--ng-fill)] self-start">
                {(["curl", "javascript"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setSnippetLang(mode)}
                    className={`px-3 py-1 rounded-md text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      snippetLang === mode
                        ? "bg-[var(--ng-card)] text-[var(--ng-ink-strong)] shadow-xs"
                        : "text-[var(--ng-sub)] hover:text-[var(--ng-ink-strong)]"
                    }`}
                  >
                    {mode === "curl" ? "cURL" : "JavaScript"}
                  </button>
                ))}
              </div>
            </div>

            {/* Endpoint Selector Row */}
            <div className="flex flex-wrap items-center gap-1.5 pb-1">
              {ENDPOINTS.map((ep) => {
                const active = ep.id === selectedId;
                return (
                  <button
                    key={ep.id}
                    type="button"
                    onClick={() => handleSelectEndpoint(ep)}
                    className={`px-3 py-1.5 rounded-lg text-[12.5px] font-mono border transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-2 ${
                      active
                        ? "border-[var(--ng-brand)] bg-[var(--ng-tile)] text-[var(--ng-brand)] font-semibold"
                        : "border-[var(--ng-line)] bg-[var(--ng-card)] text-[var(--ng-ink)] hover:border-[var(--ng-sub)]"
                    }`}
                  >
                    <span
                      className={`text-[10.5px] font-bold ${
                        ep.method === "POST"
                          ? "text-[var(--ng-brand)]"
                          : "text-emerald-600 dark:text-emerald-400"
                    }`}
                    >
                      {ep.method}
                    </span>
                    <span>{ep.path}</span>
                  </button>
                );
              })}
            </div>

            {/* Split Explorer Console */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-stretch">
              {/* Request Controls + Snippet */}
              <div className="rounded-xl bg-[var(--ng-card)] border border-[var(--ng-line)] p-5 flex flex-col gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-[13px] font-mono">
                    <span
                      className={`font-bold ${
                        activeEndpoint.method === "POST"
                          ? "text-[var(--ng-brand)]"
                          : "text-emerald-600 dark:text-emerald-400"
                      }`}
                    >
                      {activeEndpoint.method}
                    </span>
                    <span className="font-semibold text-[var(--ng-ink-strong)]">
                      {activeEndpoint.path}
                    </span>
                  </div>
                  <h3 className="text-[16px] font-bold text-[var(--ng-ink-strong)]">
                    {activeEndpoint.title}
                  </h3>
                  <p className="text-[13.5px] text-[var(--ng-sub)] leading-relaxed">
                    {activeEndpoint.summary}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="dev-endpoint-input"
                    className="block text-[12.5px] font-semibold text-[var(--ng-ink-strong)]"
                  >
                    {activeEndpoint.inputLabel}
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="dev-endpoint-input"
                      type="text"
                      value={paramInput}
                      disabled={activeEndpoint.id === "weather"}
                      onChange={(e) => setParamInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleRunRequest();
                      }}
                      placeholder={activeEndpoint.inputPlaceholder}
                      className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-[var(--ng-fill)] border border-[var(--ng-line)] text-[13.5px] text-[var(--ng-ink-strong)] placeholder:text-[var(--ng-faint)] focus:outline-none focus:border-[var(--ng-brand)] disabled:opacity-60 font-mono"
                    />
                    <button
                      type="button"
                      onClick={handleRunRequest}
                      disabled={loading}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--ng-brand)] hover:bg-[var(--ng-brand-hover)] disabled:opacity-60 text-white text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>{loading ? "Sending..." : "Send"}</span>
                    </button>
                  </div>
                </div>

                <div className="mt-auto space-y-2 pt-2">
                  <div className="flex items-center justify-between text-[12px] text-[var(--ng-sub)]">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <Code2 className="w-3.5 h-3.5" />
                      <span>
                        {snippetLang === "curl"
                          ? "cURL request"
                          : "Fetch snippet"}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopy(
                          `snippet-${activeEndpoint.id}-${snippetLang}`,
                          snippetLang === "curl" ? built.curl : built.js
                        )
                      }
                      className="inline-flex items-center gap-1 text-[var(--ng-brand)] font-semibold hover:underline cursor-pointer"
                    >
                      {copiedKey ===
                      `snippet-${activeEndpoint.id}-${snippetLang}` ? (
                        <>
                          <Check className="w-3 h-3" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="p-3.5 rounded-lg bg-neutral-950 text-neutral-100 font-mono text-[12px] leading-relaxed overflow-x-auto m-0">
                    <code>{snippetLang === "curl" ? built.curl : built.js}</code>
                  </pre>
                </div>
              </div>

              {/* Response Panel */}
              <div className="rounded-xl bg-neutral-950 text-neutral-100 border border-neutral-800 p-5 flex flex-col gap-3 min-h-[290px]">
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-neutral-800 text-[12px] font-mono">
                  <span className="text-neutral-300">Response</span>
                  <div className="flex items-center gap-3 tabular-nums">
                    {responseStatus !== null && (
                      <span
                        className={
                          responseStatus >= 200 && responseStatus < 300
                            ? "text-emerald-400 font-semibold"
                            : "text-red-400 font-semibold"
                        }
                      >
                        HTTP {responseStatus}
                      </span>
                    )}
                    {responseTimeMs !== null && (
                      <span className="text-neutral-400">
                        {responseTimeMs} ms
                      </span>
                    )}
                    {responseBody && (
                      <button
                        type="button"
                        onClick={() => handleCopy("response-json", responseBody)}
                        className="text-neutral-300 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                      >
                        {copiedKey === "response-json" ? (
                          <Check className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        <span>Copy</span>
                      </button>
                    )}
                  </div>
                </div>

                {loading ? (
                  <div className="flex-1 grid place-items-center text-[13px] font-mono text-neutral-400">
                    Waiting for {activeEndpoint.path} response...
                  </div>
                ) : responseError && !responseBody ? (
                  <div className="flex-1 grid place-items-center text-[13px] font-mono text-red-400 text-center px-4">
                    {responseError}
                  </div>
                ) : responseBody ? (
                  <pre className="flex-1 overflow-auto max-h-[360px] font-mono text-[12px] leading-relaxed text-neutral-100 m-0">
                    <code>{responseBody}</code>
                  </pre>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-center px-6 gap-2">
                    <Terminal className="w-5 h-5 text-neutral-500" />
                    <p className="text-[13px] text-neutral-300">
                      Click <strong className="text-white">Send</strong> to run{" "}
                      <code className="font-mono text-red-400">
                        {activeEndpoint.method} {activeEndpoint.path}
                      </code>{" "}
                      against this server.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Structured Endpoint Reference Table */}
          <section
            id="endpoints"
            className="space-y-4 pt-8 border-t border-[var(--ng-line)] scroll-mt-20"
          >
            <h2 className="font-ng-head text-[22px] font-bold text-[var(--ng-ink-strong)] tracking-tight">
              Endpoints Reference
            </h2>

            <div className="overflow-x-auto rounded-xl border border-[var(--ng-line)] bg-[var(--ng-card)]">
              <table className="w-full text-left border-collapse text-[13.5px]">
                <thead>
                  <tr className="border-b border-[var(--ng-line)] text-[12px] font-semibold text-[var(--ng-sub)]">
                    <th className="py-2.5 px-4 whitespace-nowrap">Method</th>
                    <th className="py-2.5 px-4 whitespace-nowrap">Endpoint</th>
                    <th className="py-2.5 px-4">Parameters</th>
                    <th className="py-2.5 px-4">Description</th>
                    <th className="py-2.5 px-4 text-right whitespace-nowrap">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {ENDPOINTS.map((ep) => (
                    <tr
                      key={ep.id}
                      className="border-b last:border-b-0 border-[var(--ng-line)] hover:bg-[var(--ng-fill)]/60 transition-colors"
                    >
                      <td className="py-3 px-4 font-mono text-[12px] font-bold whitespace-nowrap">
                        <span
                          className={
                            ep.method === "POST"
                              ? "text-[var(--ng-brand)]"
                              : "text-emerald-600 dark:text-emerald-400"
                          }
                        >
                          {ep.method}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-[12.5px] font-semibold text-[var(--ng-ink-strong)] whitespace-nowrap">
                        {ep.path}
                      </td>
                      <td className="py-3 px-4 font-mono text-[12px] text-[var(--ng-sub)]">
                        {ep.params.length === 0
                          ? "None"
                          : ep.params
                              .map((p) => (p.required ? `${p.name}*` : p.name))
                              .join(", ")}
                      </td>
                      <td className="py-3 px-4 text-[13px] text-[var(--ng-ink)] min-w-[220px]">
                        {ep.summary}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            handleSelectEndpoint(ep);
                            scrollToSection("explorer");
                          }}
                          className="text-[12.5px] font-semibold text-[var(--ng-brand)] hover:underline cursor-pointer"
                        >
                          Test →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Search URL & Subdomain Routing Section */}
          <section
            id="search-urls"
            className="space-y-4 pt-8 border-t border-[var(--ng-line)] pb-6 scroll-mt-20"
          >
            <div className="space-y-1.5 max-w-2xl">
              <h2 className="font-ng-head text-[22px] font-bold text-[var(--ng-ink-strong)] tracking-tight">
                Shareable Search URLs &amp; Subdomains
              </h2>
              <p className="text-[13.5px] text-[var(--ng-sub)] leading-relaxed">
                Link directly to SearLok search results, specific tabs, or the
                developer portal using clean query parameters or the{" "}
                <code className="font-mono text-[var(--ng-ink-strong)]">
                  developer.*
                </code>{" "}
                subdomain.
              </p>
            </div>

            <div className="overflow-x-auto rounded-xl border border-[var(--ng-line)] bg-[var(--ng-card)]">
              <table className="w-full text-left border-collapse text-[13.5px]">
                <thead>
                  <tr className="border-b border-[var(--ng-line)] text-[12px] font-semibold text-[var(--ng-sub)]">
                    <th className="py-2.5 px-4 whitespace-nowrap">Parameter / Path</th>
                    <th className="py-2.5 px-4 whitespace-nowrap">Example</th>
                    <th className="py-2.5 px-4">Behavior</th>
                  </tr>
                </thead>
                <tbody>
                  {URL_PARAMS.map((row) => (
                    <tr
                      key={row.param}
                      className="border-b last:border-b-0 border-[var(--ng-line)]"
                    >
                      <td className="py-3 px-4 font-mono text-[12.5px] font-semibold text-[var(--ng-brand)] whitespace-nowrap">
                        {row.param}
                      </td>
                      <td className="py-3 px-4 font-mono text-[12px] text-[var(--ng-ink-strong)] whitespace-nowrap">
                        {row.example}
                      </td>
                      <td className="py-3 px-4 text-[13px] text-[var(--ng-ink)]">
                        {row.desc}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>

      {/* Quiet Footer */}
      <footer className="border-t border-[var(--ng-line)] bg-[var(--ng-card)]/60">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-[12.5px] text-[var(--ng-sub)]">
          <span>SearLok Developers · Nepal’s Search Engine &amp; Internet Portal</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onGoHome}
              className="hover:text-[var(--ng-brand)] transition-colors cursor-pointer"
            >
              SearLok Home
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onGoDiscover}
              className="hover:text-[var(--ng-brand)] transition-colors cursor-pointer"
            >
              Discover
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onOpenAuth}
              className="hover:text-[var(--ng-brand)] transition-colors cursor-pointer"
            >
              Account
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
