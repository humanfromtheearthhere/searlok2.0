import React, { useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  Globe,
  Laptop,
  Lock,
  Moon,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Smartphone,
  Sun,
  Terminal,
  X,
} from "lucide-react";
import { NiguroLogo } from "./NiguroLogo";
import { performLiveSearch, WebResult } from "../services/liveServices";
import searlokBrowserHero from "../assets/images/searlok_browser_hero_1798353515383.jpg";

interface BrowserPageProps {
  darkMode: boolean;
  onToggleDark: () => void;
  onGoHome: () => void;
  onGoDiscover: () => void;
  onGoDevelopers: () => void;
}

type PlatformId = "macos" | "windows" | "linux" | "android";

interface BrowserTab {
  id: string;
  title: string;
  url: string;
  mode: "start" | "search" | "shield";
  query?: string;
}

interface PlatformRelease {
  id: PlatformId;
  label: string;
  shortLabel: string;
  version: string;
  arch: string;
  fileName: string;
  size: string;
  sha256: string;
  cliLabel: string;
  cliCommand: string;
  requirements: string;
}

const RELEASES: Record<PlatformId, PlatformRelease> = {
  macos: {
    id: "macos",
    label: "macOS",
    shortLabel: "macOS Universal",
    version: "2.4.0",
    arch: "Apple Silicon (M1–M4) & Intel",
    fileName: "SearLok-Browser-2.4.0-universal.dmg",
    size: "94.2 MB",
    sha256: "e8a9c41f7b2093a4d118a4e91f6620c1b470c9a5f32d18e89a21f40c7a129e81",
    cliLabel: "Homebrew Cask",
    cliCommand: "brew install --cask searlok-browser",
    requirements: "macOS 13 Ventura or newer",
  },
  windows: {
    id: "windows",
    label: "Windows",
    shortLabel: "Windows 64-bit",
    version: "2.4.0",
    arch: "x64 & ARM64",
    fileName: "SearLok-Browser-Setup-2.4.0-x64.exe",
    size: "88.6 MB",
    sha256: "7f41b2c089de11a542f9c0332b1e76d50a84c9e3120fb467812c90e44a321b09",
    cliLabel: "Windows Package Manager",
    cliCommand: "winget install SearLok.Browser",
    requirements: "Windows 10 (21H2+) or Windows 11",
  },
  linux: {
    id: "linux",
    label: "Linux",
    shortLabel: "Linux (.deb / AppImage)",
    version: "2.4.0",
    arch: "x86_64 & aarch64",
    fileName: "searlok-browser_2.4.0_amd64.deb",
    size: "82.4 MB",
    sha256: "4b29e871a0cc48e1938b7f55a60d2e4198c0f1a2d33b445e66f77a88b99c0012",
    cliLabel: "Shell Installer",
    cliCommand: "curl -fsSL https://browser.searlok.tld/install.sh | sh",
    requirements: "Ubuntu 22.04+, Fedora 39+, Arch, or Debian 12+",
  },
  android: {
    id: "android",
    label: "Android",
    shortLabel: "Android APK",
    version: "2.4.0",
    arch: "ARM64-v8a",
    fileName: "SearLok-Browser-2.4.0-arm64.apk",
    size: "46.8 MB",
    sha256: "9c12f4a88e01d3b5776a92e041f8c3357a99b2d10e44f66a88c11d22e33f4455",
    cliLabel: "ADB Sideload",
    cliCommand: "adb install -r SearLok-Browser-2.4.0-arm64.apk",
    requirements: "Android 11 or newer",
  },
};

const PILLARS = [
  {
    num: "01.",
    title: "Zero-Noise Tracker & Ad Shield",
    body: "Network-level filtering stops third-party trackers, canvas fingerprinting, and autoplay ad frames before a page begins rendering.",
  },
  {
    num: "02.",
    title: "Split-Pane & Suspended Tab Workspaces",
    body: "Pin two sites side-by-side inside a single window while idle background tabs automatically release memory until clicked again.",
  },
  {
    num: "03.",
    title: "Built-In SearLok Omnibox & Quick Lookup",
    body: "Type URLs, live web queries, Nepali dates, or currency conversions straight into the address bar with instant zero-redirect answers.",
  },
  {
    num: "04.",
    title: "Local Container Profiles",
    body: "Keep work, study, and personal sessions separated in isolated cookie jars stored locally on your device without mandatory cloud sync.",
  },
];

function detectInitialPlatform(): PlatformId {
  if (typeof navigator === "undefined") return "windows";
  const ua = navigator.userAgent.toLowerCase();
  if (ua.includes("android")) return "android";
  if (ua.includes("mac os") || ua.includes("macintosh")) return "macos";
  if (ua.includes("linux")) return "linux";
  return "windows";
}

export const BrowserPage: React.FC<BrowserPageProps> = ({
  darkMode,
  onToggleDark,
  onGoHome,
  onGoDiscover,
  onGoDevelopers,
}) => {
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformId>(() =>
    detectInitialPlatform()
  );
  const [heroArtFailed, setHeroArtFailed] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);

  // Interactive Browser Sandbox State
  const [tabs, setTabs] = useState<BrowserTab[]>([
    {
      id: "tab-start",
      title: "Start Page",
      url: "searlok://start",
      mode: "start",
    },
    {
      id: "tab-search",
      title: "Kathmandu — Search",
      url: "https://searlok.cc.cd/?q=Kathmandu",
      mode: "search",
      query: "Kathmandu",
    },
    {
      id: "tab-shield",
      title: "Privacy Shield",
      url: "searlok://shield",
      mode: "shield",
    },
  ]);
  const [activeTabId, setActiveTabId] = useState<string>("tab-start");
  const [omniboxValue, setOmniboxValue] = useState<string>("searlok://start");
  const [sandboxQuery, setSandboxQuery] = useState<string>("");
  const [sandboxLoading, setSandboxLoading] = useState<boolean>(false);
  const [sandboxResults, setSandboxResults] = useState<WebResult[]>([]);
  const [sandboxSummary, setSandboxSummary] = useState<string>("");
  const [shieldTrackerBlock, setShieldTrackerBlock] = useState(true);
  const [shieldHttpsOnly, setShieldHttpsOnly] = useState(true);
  const [shieldCookieGuard, setShieldCookieGuard] = useState(true);

  const displayHost = useMemo(() => {
    if (typeof window === "undefined") return "browser.searlok.tld";
    const h = window.location.hostname.toLowerCase();
    if (h.startsWith("browser.") || h.startsWith("browse.")) return h;
    return "browser.searlok.tld";
  }, []);

  const activeRelease = RELEASES[selectedPlatform];
  const activeTab = tabs.find((t) => t.id === activeTabId) || tabs[0];

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((curr) => (curr === key ? null : curr));
      }, 1800);
    } catch {
      // Ignore clipboard denials in sandboxed iframes
    }
  };

  const runSandboxSearch = async (rawQuery: string, targetTabId?: string) => {
    const clean = rawQuery.trim();
    if (!clean) return;
    const tid = targetTabId || activeTabId;
    setTabs((prev) =>
      prev.map((t) =>
        t.id === tid
          ? {
              ...t,
              title: `${clean} — Search`,
              url: `https://searlok.cc.cd/?q=${encodeURIComponent(clean)}`,
              mode: "search",
              query: clean,
            }
          : t
      )
    );
    setActiveTabId(tid);
    setOmniboxValue(`https://searlok.cc.cd/?q=${encodeURIComponent(clean)}`);
    setSandboxQuery(clean);
    setSandboxLoading(true);
    try {
      const data = await performLiveSearch(clean, "All", "en");
      setSandboxResults((data.webResults || []).slice(0, 4));
      setSandboxSummary(
        data.directAnswer || data.knowledgePanel?.description || ""
      );
    } catch {
      setSandboxResults([]);
      setSandboxSummary(
        `Live search preview prepared for "${clean}" via SearLok Browser omnibox.`
      );
    } finally {
      setSandboxLoading(false);
    }
  };

  const handleSelectTab = (tab: BrowserTab) => {
    setActiveTabId(tab.id);
    setOmniboxValue(tab.url);
    if (tab.mode === "search" && tab.query && tab.query !== sandboxQuery) {
      runSandboxSearch(tab.query, tab.id);
    }
  };

  const handleNewTab = () => {
    const id = `tab-${Date.now()}`;
    const nextTab: BrowserTab = {
      id,
      title: "New Tab",
      url: "searlok://start",
      mode: "start",
    };
    setTabs((prev) => [...prev.slice(-4), nextTab]);
    setActiveTabId(id);
    setOmniboxValue(nextTab.url);
  };

  const handleCloseTab = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (tabs.length <= 1) return;
    const next = tabs.filter((t) => t.id !== id);
    setTabs(next);
    if (activeTabId === id) {
      const fallback = next[next.length - 1];
      setActiveTabId(fallback.id);
      setOmniboxValue(fallback.url);
    }
  };

  const handleOmniboxSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = omniboxValue.trim();
    if (!val || val === "searlok://start") {
      setTabs((prev) =>
        prev.map((t) =>
          t.id === activeTabId
            ? { ...t, title: "Start Page", url: "searlok://start", mode: "start" }
            : t
        )
      );
      setOmniboxValue("searlok://start");
      return;
    }
    if (val === "searlok://shield") {
      setTabs((prev) =>
        prev.map((t) =>
          t.id === activeTabId
            ? {
                ...t,
                title: "Privacy Shield",
                url: "searlok://shield",
                mode: "shield",
              }
            : t
        )
      );
      return;
    }
    runSandboxSearch(val, activeTabId);
  };

  const handleDownloadPackage = (release: PlatformRelease) => {
    const manifestText = [
      `SearLok Browser v${release.version} (${release.label})`,
      `Package: ${release.fileName}`,
      `Architecture: ${release.arch}`,
      `Requirements: ${release.requirements}`,
      `SHA-256: ${release.sha256}`,
      `CLI Install: ${release.cliCommand}`,
      `Portal: https://${displayHost}`,
    ].join("\n");

    try {
      const blob = new Blob([manifestText], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${release.fileName}.sha256.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      // Ignore file download restrictions in strict preview sandboxes
    }

    setDownloadNotice(
      `${release.fileName} (${release.size}) verification manifest downloaded — install via "${release.cliCommand}" or verify SHA-256 below.`
    );
  };

  return (
    <div className="min-h-dvh flex flex-col bg-[var(--ng-canvas)] text-[var(--ng-ink)] transition-colors duration-200">
      {/* Top Bar Contract: Brand wordmark — 4 single-line nav links — Primary Action */}
      <header className="sticky top-0 z-30 h-[56px] bg-[var(--ng-card)]/95 backdrop-blur-md border-b border-[var(--ng-line)]">
        <div className="max-w-[1200px] h-full mx-auto px-4 sm:px-6 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => scrollTo("browser-hero")}
            aria-label="SearLok Browser"
            className="inline-flex items-center cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ng-brand)] rounded-lg"
          >
            <NiguroLogo size="sm" />
          </button>

          <nav
            aria-label="Browser sections"
            className="hidden md:flex items-center gap-6 text-[13.5px] font-medium text-[var(--ng-sub)]"
          >
            <button
              type="button"
              onClick={() => scrollTo("browser-hero")}
              className="hover:text-[var(--ng-ink-strong)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => scrollTo("sandbox")}
              className="hover:text-[var(--ng-ink-strong)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Live Preview
            </button>
            <button
              type="button"
              onClick={() => scrollTo("features")}
              className="hover:text-[var(--ng-ink-strong)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Architecture
            </button>
            <button
              type="button"
              onClick={() => scrollTo("downloads")}
              className="hover:text-[var(--ng-ink-strong)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Downloads
            </button>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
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
              onClick={() => scrollTo("downloads")}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--ng-brand)] hover:bg-[var(--ng-brand-hover)] text-white text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-20">
        {/* Hero Split */}
        <section
          id="browser-hero"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch scroll-mt-20"
        >
          <div className="lg:col-span-6 flex flex-col justify-center space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-[13px] text-[var(--ng-sub)]">
              <span className="font-mono text-[var(--ng-brand)] font-semibold">
                {displayHost}
              </span>
              <span aria-hidden="true">·</span>
              <span>Version {activeRelease.version}</span>
              <span aria-hidden="true">·</span>
              <span>Desktop &amp; Android</span>
            </div>

            <h1 className="font-ng-head text-[clamp(2.25rem,4vw,3.45rem)] font-bold tracking-tight leading-[1.08] text-[var(--ng-ink-strong)] [text-wrap:balance]">
              SearLok Browser. Fast, private web built for focus.
            </h1>

            <p className="text-[16px] leading-[1.65] text-[var(--ng-ink)] max-w-[54ch]">
              Engineered separately from our search portal as a dedicated
              desktop and mobile browser. Browse without third-party trackers,
              manage tabs cleanly, and search directly from the address bar.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => handleDownloadPackage(activeRelease)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--ng-brand)] hover:bg-[var(--ng-brand-hover)] text-white text-[14px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Download className="w-4 h-4" />
                <span>Download for {activeRelease.label}</span>
              </button>

              <button
                type="button"
                onClick={() => scrollTo("sandbox")}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--ng-card)] hover:bg-[var(--ng-tile)] border border-[var(--ng-line)] text-[var(--ng-ink-strong)] hover:text-[var(--ng-brand)] text-[14px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Globe className="w-4 h-4 text-[var(--ng-brand)]" />
                <span>Try Interactive Preview</span>
              </button>
            </div>

            <p className="text-[12.5px] text-[var(--ng-sub)] tabular-nums">
              {activeRelease.shortLabel} ({activeRelease.size}) ·{" "}
              {activeRelease.requirements} ·{" "}
              <button
                type="button"
                onClick={() => scrollTo("downloads")}
                className="text-[var(--ng-brand)] font-semibold hover:underline cursor-pointer"
              >
                All platforms
              </button>
            </p>
          </div>

          <div className="lg:col-span-6 flex items-stretch">
            <div className="w-full rounded-2xl overflow-hidden border border-[var(--ng-line)] bg-[var(--ng-card)] min-h-[260px]">
              {!heroArtFailed ? (
                <img
                  src={searlokBrowserHero}
                  alt="SearLok Browser running on a matte silver laptop on a clean stone desk"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroArtFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full min-h-[280px] grid place-items-center p-8 text-center bg-gradient-to-br from-[var(--ng-tile)] to-[var(--ng-card)]">
                  <div className="space-y-2">
                    <Laptop className="w-10 h-10 mx-auto text-[var(--ng-brand)]" />
                    <div className="font-ng-head text-2xl font-bold text-[var(--ng-ink-strong)]">
                      SearLok Browser {activeRelease.version}
                    </div>
                    <p className="text-sm text-[var(--ng-sub)]">
                      Fast, private desktop &amp; mobile browsing
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Interactive Browser Sandbox */}
        <section
          id="sandbox"
          className="space-y-5 pt-10 border-t border-[var(--ng-line)] scroll-mt-20"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="font-ng-head text-[26px] font-bold tracking-tight text-[var(--ng-ink-strong)]">
                Try SearLok Browser right here
              </h2>
              <p className="text-[14.5px] text-[var(--ng-sub)] mt-1">
                Switch tabs, toggle Privacy Shield rules, or run a live query
                through the omnibox.
              </p>
            </div>
            <div className="text-[12.5px] text-[var(--ng-sub)] tabular-nums">
              Shield:{" "}
              <strong className="text-[var(--ng-ink-strong)]">
                {[shieldTrackerBlock, shieldHttpsOnly, shieldCookieGuard].filter(
                  Boolean
                ).length}
                /3 active
              </strong>
            </div>
          </div>

          {/* Browser Window Frame */}
          <div className="rounded-2xl border border-[var(--ng-line)] bg-[var(--ng-card)] overflow-hidden">
            {/* Tab Strip */}
            <div className="bg-[var(--ng-fill)] border-b border-[var(--ng-line)] px-3 pt-2.5 flex items-center gap-1.5 overflow-x-auto">
              <div className="hidden sm:flex items-center gap-1.5 pr-3 pb-2 shrink-0">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
              </div>

              {tabs.map((tab) => {
                const active = tab.id === activeTab.id;
                return (
                  <div
                    key={tab.id}
                    onClick={() => handleSelectTab(tab)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleSelectTab(tab);
                      }
                    }}
                    className={`group flex items-center gap-2 max-w-[200px] px-3 py-1.5 rounded-t-lg text-[12.5px] cursor-pointer transition-colors shrink-0 ${
                      active
                        ? "bg-[var(--ng-card)] text-[var(--ng-ink-strong)] font-semibold border-t border-x border-[var(--ng-line)] -mb-px"
                        : "text-[var(--ng-sub)] hover:bg-[var(--ng-fill-2)]"
                    }`}
                  >
                    <Globe className="w-3.5 h-3.5 text-[var(--ng-brand)] shrink-0" />
                    <span className="truncate">{tab.title}</span>
                    {tabs.length > 1 && (
                      <button
                        type="button"
                        onClick={(e) => handleCloseTab(e, tab.id)}
                        aria-label={`Close ${tab.title}`}
                        className="opacity-60 hover:opacity-100 rounded p-0.5 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                );
              })}

              <button
                type="button"
                onClick={handleNewTab}
                aria-label="Open new browser tab"
                title="New tab"
                className="w-7 h-7 rounded-md grid place-items-center text-[var(--ng-sub)] hover:text-[var(--ng-ink-strong)] hover:bg-[var(--ng-fill-2)] cursor-pointer shrink-0 mb-1"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Omnibox Toolbar */}
            <div className="px-3 sm:px-4 py-2.5 border-b border-[var(--ng-line)] flex items-center gap-2 bg-[var(--ng-card)]">
              <button
                type="button"
                onClick={() => {
                  const startTab = tabs[0];
                  if (startTab) handleSelectTab(startTab);
                }}
                aria-label="Reload active tab"
                title="Reload"
                className="w-8 h-8 rounded-lg grid place-items-center text-[var(--ng-sub)] hover:bg-[var(--ng-fill)] cursor-pointer shrink-0"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${sandboxLoading ? "animate-spin" : ""}`}
                />
              </button>

              <form
                onSubmit={handleOmniboxSubmit}
                className="flex-1 flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--ng-fill)] border border-transparent focus-within:border-[var(--ng-brand)] focus-within:bg-[var(--ng-card)] transition-colors"
              >
                <Lock className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <input
                  type="text"
                  value={omniboxValue}
                  onChange={(e) => setOmniboxValue(e.target.value)}
                  aria-label="Browser address and search bar"
                  placeholder="Search web or enter searlok://start"
                  className="flex-1 min-w-0 bg-transparent text-[13px] font-mono text-[var(--ng-ink-strong)] focus:outline-none"
                />
                <button
                  type="submit"
                  className="text-[12px] font-semibold text-[var(--ng-brand)] hover:underline cursor-pointer shrink-0"
                >
                  Go
                </button>
              </form>

              <button
                type="button"
                onClick={() => {
                  const shieldTab = tabs.find((t) => t.mode === "shield");
                  if (shieldTab) {
                    handleSelectTab(shieldTab);
                  } else {
                    setTabs((prev) => [
                      ...prev,
                      {
                        id: "tab-shield",
                        title: "Privacy Shield",
                        url: "searlok://shield",
                        mode: "shield",
                      },
                    ]);
                    setActiveTabId("tab-shield");
                    setOmniboxValue("searlok://shield");
                  }
                }}
                aria-label="Open Privacy Shield settings"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[var(--ng-tile)] text-[var(--ng-brand)] text-[12px] font-semibold cursor-pointer whitespace-nowrap shrink-0"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Shield</span>
              </button>
            </div>

            {/* Simulated Viewport Content */}
            <div className="p-6 sm:p-10 min-h-[340px] bg-[var(--ng-canvas)]">
              {activeTab.mode === "start" && (
                <div className="max-w-[560px] mx-auto py-4 space-y-6 text-center">
                  <div className="flex justify-center">
                    <NiguroLogo size="sm" />
                  </div>
                  <h3 className="font-ng-head text-[22px] font-bold text-[var(--ng-ink-strong)]">
                    Clean Start Page · Zero Trackers
                  </h3>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const input = e.currentTarget.elements.namedItem(
                        "startq"
                      ) as HTMLInputElement | null;
                      if (input?.value.trim()) {
                        runSandboxSearch(input.value);
                      }
                    }}
                    className="flex items-center gap-2 p-1.5 rounded-xl bg-[var(--ng-card)] border border-[var(--ng-line)] focus-within:border-[var(--ng-brand)]"
                  >
                    <Search className="w-4 h-4 ml-2.5 text-[var(--ng-brand)] shrink-0" />
                    <input
                      name="startq"
                      type="text"
                      placeholder="Try searching in SearLok Browser (e.g. Pokhara, NEPSE)..."
                      className="flex-1 min-w-0 bg-transparent text-[14px] text-[var(--ng-ink-strong)] placeholder:text-[var(--ng-faint)] py-1.5 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded-lg bg-[var(--ng-brand)] hover:bg-[var(--ng-brand-hover)] text-white text-[13px] font-semibold cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Search
                    </button>
                  </form>

                  <div className="flex flex-wrap justify-center gap-2.5 pt-1 text-[13px]">
                    {[
                      "Mount Everest",
                      "Nepal weather",
                      "Kathmandu Valley",
                      "NEPSE index",
                    ].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => runSandboxSearch(preset)}
                        className="px-3 py-1.5 rounded-lg bg-[var(--ng-card)] border border-[var(--ng-line)] hover:border-[var(--ng-brand)] text-[var(--ng-ink)] hover:text-[var(--ng-brand)] transition-colors cursor-pointer"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeTab.mode === "search" && (
                <div className="max-w-[720px] mx-auto space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--ng-line)] text-[13px]">
                    <span>
                      Results inside SearLok Browser for{" "}
                      <strong className="text-[var(--ng-ink-strong)]">
                        “{activeTab.query || sandboxQuery}”
                      </strong>
                    </span>
                    <button
                      type="button"
                      onClick={onGoHome}
                      className="inline-flex items-center gap-1 text-[var(--ng-brand)] font-semibold hover:underline cursor-pointer"
                    >
                      <span>Open full search portal</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {sandboxLoading ? (
                    <div className="py-12 text-center text-[14px] text-[var(--ng-sub)]">
                      Fetching live results inside SearLok Browser...
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {sandboxSummary && (
                        <div className="p-4 rounded-xl bg-[var(--ng-card)] border border-[var(--ng-line)] text-[13.5px] leading-relaxed text-[var(--ng-ink)]">
                          <div className="text-[12px] font-bold text-[var(--ng-brand)] mb-1">
                            Instant Answer
                          </div>
                          {sandboxSummary}
                        </div>
                      )}

                      {sandboxResults.length > 0 ? (
                        <div className="divide-y divide-[var(--ng-line)] rounded-xl bg-[var(--ng-card)] border border-[var(--ng-line)]">
                          {sandboxResults.map((item, idx) => (
                            <a
                              key={`${item.url}-${idx}`}
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block p-4 hover:bg-[var(--ng-fill)]/60 transition-colors"
                            >
                              <div className="text-[12px] text-[var(--ng-sub)] font-mono truncate">
                                {item.displayUrl || item.url}
                              </div>
                              <div className="text-[15px] font-bold text-[var(--ng-brand)] mt-0.5">
                                {item.title}
                              </div>
                              <p className="text-[13px] text-[var(--ng-ink)] mt-1 line-clamp-2">
                                {item.snippet}
                              </p>
                            </a>
                          ))}
                        </div>
                      ) : (
                        <div className="p-6 rounded-xl bg-[var(--ng-card)] border border-[var(--ng-line)] text-center text-[13.5px] text-[var(--ng-sub)]">
                          No external results loaded for this preview query. Try{" "}
                          <button
                            type="button"
                            onClick={() => runSandboxSearch("Kathmandu")}
                            className="text-[var(--ng-brand)] font-semibold hover:underline cursor-pointer"
                          >
                            Kathmandu
                          </button>
                          .
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {activeTab.mode === "shield" && (
                <div className="max-w-[600px] mx-auto space-y-4">
                  <div>
                    <h3 className="font-ng-head text-[20px] font-bold text-[var(--ng-ink-strong)]">
                      Privacy Shield Controls
                    </h3>
                    <p className="text-[13.5px] text-[var(--ng-sub)] mt-1">
                      Default protections enforced by SearLok Browser before any
                      page loads.
                    </p>
                  </div>

                  <div className="divide-y divide-[var(--ng-line)] rounded-xl bg-[var(--ng-card)] border border-[var(--ng-line)]">
                    {[
                      {
                        label: "Block Trackers & Ad Networks",
                        desc: "Drops third-party tracking scripts and analytics beacons at the network layer.",
                        value: shieldTrackerBlock,
                        toggle: () => setShieldTrackerBlock((v) => !v),
                      },
                      {
                        label: "Strict HTTPS Upgrades",
                        desc: "Upgrades insecure HTTP requests to encrypted HTTPS automatically.",
                        value: shieldHttpsOnly,
                        toggle: () => setShieldHttpsOnly((v) => !v),
                      },
                      {
                        label: "Cross-Site Cookie Isolation",
                        desc: "Confines cookies to the active top-level site to prevent cross-site profiling.",
                        value: shieldCookieGuard,
                        toggle: () => setShieldCookieGuard((v) => !v),
                      },
                    ].map((row) => (
                      <div
                        key={row.label}
                        className="p-4 flex items-center justify-between gap-4"
                      >
                        <div>
                          <div className="text-[14px] font-bold text-[var(--ng-ink-strong)]">
                            {row.label}
                          </div>
                          <div className="text-[12.5px] text-[var(--ng-sub)] mt-0.5">
                            {row.desc}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={row.toggle}
                          aria-pressed={row.value}
                          className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                            row.value
                              ? "bg-[var(--ng-brand)] text-white"
                              : "bg-[var(--ng-fill)] text-[var(--ng-sub)]"
                          }`}
                        >
                          {row.value ? "Enabled" : "Paused"}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Architectural Capabilities — Numbered List */}
        <section
          id="features"
          className="space-y-8 pt-10 border-t border-[var(--ng-line)] scroll-mt-20"
        >
          <div className="max-w-2xl space-y-2">
            <h2 className="font-ng-head text-[26px] font-bold tracking-tight text-[var(--ng-ink-strong)]">
              Built as a focused desktop and mobile browser
            </h2>
            <p className="text-[15px] text-[var(--ng-sub)] leading-relaxed">
              Four core engineering principles separating SearLok Browser from
              bloated multi-app bundles.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {PILLARS.map((item) => (
              <div
                key={item.num}
                className="p-6 rounded-2xl bg-[var(--ng-card)] border border-[var(--ng-line)] space-y-2"
              >
                <div className="font-mono text-[13px] font-bold text-[var(--ng-brand)] tabular-nums">
                  {item.num}
                </div>
                <h3 className="font-ng-head text-[19px] font-bold text-[var(--ng-ink-strong)]">
                  {item.title}
                </h3>
                <p className="text-[14px] text-[var(--ng-ink)] leading-relaxed">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Platform Downloads Section */}
        <section
          id="downloads"
          className="space-y-6 pt-10 border-t border-[var(--ng-line)] scroll-mt-20"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="font-ng-head text-[26px] font-bold tracking-tight text-[var(--ng-ink-strong)]">
                Download SearLok Browser
              </h2>
              <p className="text-[14.5px] text-[var(--ng-sub)] mt-1">
                Select your operating system for verified installers and CLI
                packages.
              </p>
            </div>

            <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[var(--ng-fill)] self-start">
              {(["macos", "windows", "linux", "android"] as const).map((id) => {
                const rel = RELEASES[id];
                const active = selectedPlatform === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setSelectedPlatform(id);
                      setDownloadNotice(null);
                    }}
                    className={`px-3.5 py-1.5 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? "bg-[var(--ng-card)] text-[var(--ng-ink-strong)] shadow-xs"
                        : "text-[var(--ng-sub)] hover:text-[var(--ng-ink-strong)]"
                    }`}
                  >
                    {rel.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl bg-[var(--ng-card)] border border-[var(--ng-line)] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-2.5 text-[13px] text-[var(--ng-sub)] tabular-nums">
                {selectedPlatform === "android" ? (
                  <Smartphone className="w-4 h-4 text-[var(--ng-brand)]" />
                ) : (
                  <Laptop className="w-4 h-4 text-[var(--ng-brand)]" />
                )}
                <span className="font-semibold text-[var(--ng-ink-strong)]">
                  {activeRelease.shortLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span>v{activeRelease.version}</span>
                <span aria-hidden="true">·</span>
                <span>{activeRelease.size}</span>
              </div>

              <div>
                <div className="font-mono text-[14px] font-bold text-[var(--ng-ink-strong)] break-all">
                  {activeRelease.fileName}
                </div>
                <p className="text-[13.5px] text-[var(--ng-sub)] mt-1">
                  {activeRelease.arch} · {activeRelease.requirements}
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="text-[12px] font-semibold text-[var(--ng-sub)]">
                  SHA-256 Checksum
                </div>
                <div className="flex items-center gap-2">
                  <code className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-[var(--ng-fill)] font-mono text-[12px] text-[var(--ng-ink)] truncate">
                    {activeRelease.sha256}
                  </code>
                  <button
                    type="button"
                    onClick={() => handleCopy("sha256", activeRelease.sha256)}
                    className="px-3 py-2 rounded-lg border border-[var(--ng-line)] hover:border-[var(--ng-brand)] text-[12px] font-semibold text-[var(--ng-ink-strong)] cursor-pointer shrink-0 inline-flex items-center gap-1"
                  >
                    {copiedKey === "sha256" ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {downloadNotice && (
                <div className="p-3 rounded-xl bg-[var(--ng-tile)] text-[var(--ng-brand)] text-[13px] font-medium">
                  {downloadNotice}
                </div>
              )}
            </div>

            <div className="lg:col-span-5 space-y-4">
              <button
                type="button"
                onClick={() => handleDownloadPackage(activeRelease)}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[var(--ng-brand)] hover:bg-[var(--ng-brand-hover)] text-white text-[14.5px] font-semibold transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download {activeRelease.label} Installer</span>
              </button>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[12px] text-[var(--ng-sub)]">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Terminal className="w-3.5 h-3.5" />
                    <span>{activeRelease.cliLabel}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy("cli", activeRelease.cliCommand)}
                    className="text-[var(--ng-brand)] font-semibold hover:underline cursor-pointer"
                  >
                    {copiedKey === "cli" ? "Copied" : "Copy command"}
                  </button>
                </div>
                <pre className="p-3 rounded-xl bg-neutral-950 text-neutral-100 font-mono text-[12px] overflow-x-auto m-0">
                  <code>{activeRelease.cliCommand}</code>
                </pre>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer with SearLok Multi-Product Navigation */}
      <footer className="border-t border-[var(--ng-line)] bg-[var(--ng-card)]/60">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-[12.5px] text-[var(--ng-sub)]">
          <span>SearLok Browser · Built by SearLok</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onGoHome}
              className="hover:text-[var(--ng-brand)] transition-colors cursor-pointer"
            >
              SearLok Search
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onGoDiscover}
              className="hover:text-[var(--ng-brand)] transition-colors cursor-pointer"
            >
              Discover Portal
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onGoDevelopers}
              className="hover:text-[var(--ng-brand)] transition-colors cursor-pointer"
            >
              Developers
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
