import React, { useState, useRef, useEffect } from "react";
import {
  Menu,
  Compass,
  Search,
  Languages,
  Moon,
  Sun,
  User,
  X,
  TrendingUp,
  ChevronDown,
  Trash2,
  RotateCcw,
  Clock,
  Flame,
  Info,
} from "lucide-react";
import { NiguroLogo, PUNTE_AI_LOGO_SRC } from "./NiguroLogo";
import {
  SpaceMode,
  LangCode,
  COPY,
  TrendingSearchItem,
} from "../data/niguroData";
import { motion, LayoutGroup } from "motion/react";

interface HeaderProps {
  space: SpaceMode;
  hasActiveSearch: boolean;
  onChangeSpace: (space: SpaceMode) => void;
  lang: LangCode;
  onToggleLang: () => void;
  darkMode: boolean;
  onToggleDark: () => void;
  onOpenMenu: () => void;
  onOpenAuth: () => void;
  onOpenBhotu: (initialQuery?: string) => void;
  searchQuery: string;
  onSearchSubmit: (q: string) => void;
  onClearSearch: () => void;
  signedInUser: string | null;
  signedInPhoto?: string | null;
  nepalTrends: TrendingSearchItem[];
  globalTrends: TrendingSearchItem[];
  recentSearches: string[];
  dismissedTrends: string[];
  onRemoveRecent: (q: string) => void;
  onClearRecent: () => void;
  onDismissTrend: (q: string) => void;
  onRestoreTrends: () => void;
  highInfoMode: boolean;
  onToggleHighInfo: (forceOn?: boolean) => void;
}

export const Header: React.FC<HeaderProps> = ({
  space,
  hasActiveSearch,
  onChangeSpace,
  lang,
  onToggleLang,
  darkMode,
  onToggleDark,
  onOpenMenu,
  onOpenAuth,
  onOpenBhotu,
  searchQuery,
  onSearchSubmit,
  onClearSearch,
  signedInUser,
  signedInPhoto,
  nepalTrends,
  globalTrends,
  recentSearches,
  dismissedTrends,
  onRemoveRecent,
  onClearRecent,
  onDismissTrend,
  onRestoreTrends,
  highInfoMode,
  onToggleHighInfo,
}) => {
  const t = COPY[lang];
  const isCleanSearchHome = space === "search" && !hasActiveSearch;
  const [draft, setDraft] = useState(searchQuery);
  const [typingOpen, setTypingOpen] = useState(false);
  const [iconHubOpen, setIconHubOpen] = useState(false);
  const [lensShiftTick, setLensShiftTick] = useState(0);
  const [langLensTick, setLangLensTick] = useState(0);
  const wrapRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    setDraft(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setTypingOpen(false);
        setIconHubOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  // Deduplicate combined live trending list while preserving order
  const allLiveTrends: TrendingSearchItem[] = [];
  const seenQueries = new Set<string>();
  for (const item of [...nepalTrends, ...globalTrends]) {
    const key = item.query.toLowerCase();
    if (!seenQueries.has(key)) {
      seenQueries.add(key);
      allLiveTrends.push(item);
    }
  }

  const visibleTrending = allLiveTrends.filter(
    (item) => !dismissedTrends.includes(item.query)
  );

  const trimmedDraft = draft.trim();
  const matchingSuggestions = trimmedDraft
    ? [
        ...recentSearches.map((q) => ({ query: q, isRecent: true, category: "Your search" })),
        ...allLiveTrends.map((tItem) => ({
          query: tItem.query,
          isRecent: false,
          category: tItem.category,
        })),
      ].filter((item, idx, arr) => {
        const lower = item.query.toLowerCase();
        return (
          lower.includes(trimmedDraft.toLowerCase()) &&
          arr.findIndex((x) => x.query.toLowerCase() === lower) === idx
        );
      })
    : [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!trimmedDraft) {
      setIconHubOpen((v) => !v);
      setTypingOpen(false);
      return;
    }
    setTypingOpen(false);
    setIconHubOpen(false);
    onSearchSubmit(trimmedDraft);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 h-[56px] transition-colors duration-200 ${
        isCleanSearchHome
          ? "bg-[var(--ng-canvas)]"
          : "bg-[var(--ng-card)]"
      }`}
    >
      {!isCleanSearchHome && <span className="ng-top-cloud" aria-hidden="true" />}

      <div className="h-full max-w-[1440px] mx-auto px-2 sm:px-4 flex items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenMenu}
            aria-label="Open SearLok services menu"
            title="Menu"
            className="w-10 h-10 rounded-full grid place-items-center text-[var(--ng-ink-strong)] hover:bg-[var(--ng-fill)] transition-colors cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>

          {!isCleanSearchHome && (
            <button
              type="button"
              onClick={() => {
                onClearSearch();
                onChangeSpace("search");
              }}
              className="px-1.5 py-1 rounded-lg hover:opacity-90 transition-opacity cursor-pointer"
              aria-label="SearLok Home"
            >
              <NiguroLogo size="sm" />
            </button>
          )}
        </div>

        {!isCleanSearchHome && (
          <form
            ref={wrapRef}
            onSubmit={handleSubmit}
            role="search"
            className="relative flex-1 max-w-[520px] hidden sm:flex items-center"
          >
            <div className="w-full h-[40px] rounded-full bg-[var(--ng-fill)] flex items-center pl-1.5 pr-1.5 gap-1.5 border border-transparent focus-within:bg-[var(--ng-card)] focus-within:border-[var(--ng-line)] focus-within:shadow-sm transition-all">
              <button
                type="button"
                onClick={() => {
                  setIconHubOpen((v) => !v);
                  setTypingOpen(false);
                }}
                title="View all trending & recent searches"
                aria-label="View all trending & recent searches"
                className={`w-7 h-7 rounded-full grid place-items-center shrink-0 transition-colors cursor-pointer ${
                  iconHubOpen
                    ? "bg-[var(--ng-brand)] text-white"
                    : "text-[var(--ng-faint)] hover:text-[var(--ng-brand)] hover:bg-[var(--ng-fill-2)]"
                }`}
              >
                <Search className="w-4 h-4" />
              </button>

              <input
                type="search"
                value={draft}
                onFocus={() => {
                  if (draft.trim()) setTypingOpen(true);
                }}
                onChange={(e) => {
                  const val = e.target.value;
                  setDraft(val);
                  setIconHubOpen(false);
                  setTypingOpen(val.trim().length > 0);
                }}
                placeholder={t.searchPlaceholder}
                aria-label="Search SearLok"
                className="flex-1 min-w-0 bg-transparent border-0 outline-none text-sm text-[var(--ng-ink)] placeholder:text-[var(--ng-faint)]"
              />
              {draft && (
                <button
                  type="button"
                  onClick={() => {
                    setDraft("");
                    setTypingOpen(false);
                    onClearSearch();
                  }}
                  aria-label="Clear search"
                  className="w-7 h-7 rounded-full grid place-items-center text-[var(--ng-sub)] hover:text-[var(--ng-ink-strong)] hover:bg-[var(--ng-fill-2)] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => onToggleHighInfo()}
                title={highInfoMode ? "High Info Mode On" : "Show High Info details"}
                aria-pressed={highInfoMode}
                className={`inline-flex items-center gap-1 px-2.5 h-7 rounded-full text-[11px] font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                  highInfoMode
                    ? "bg-[var(--ng-brand)] text-white shadow-2xs"
                    : "bg-[var(--ng-card)] text-[var(--ng-sub)] hover:text-[var(--ng-brand)] border border-[var(--ng-line)]/80"
                }`}
              >
                <Info className="w-3 h-3 shrink-0" />
                <span className="hidden md:inline">High Info</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenBhotu(trimmedDraft || undefined)}
                title={t.askBhotu}
                aria-label={t.askBhotu}
                className="w-7 h-7 rounded-full overflow-hidden grid place-items-center hover:ring-2 hover:ring-[var(--ng-brand)]/40 transition-all cursor-pointer shrink-0 bg-white"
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
            </div>

            {/* Typing Autocomplete Dropdown (only when user types a query) */}
            {typingOpen && trimmedDraft.length > 0 && (
              <div className="absolute top-[46px] left-0 right-0 rounded-xl bg-[var(--ng-card)] border border-[var(--ng-line)] shadow-lg py-2 z-50">
                {matchingSuggestions.slice(0, 6).map((item) => (
                  <button
                    key={item.query}
                    type="button"
                    onClick={() => {
                      setDraft(item.query);
                      setTypingOpen(false);
                      onSearchSubmit(item.query);
                    }}
                    className="w-full px-3 py-2 text-left text-sm text-[var(--ng-ink)] hover:bg-[var(--ng-fill)] flex items-center justify-between gap-2.5 cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      {item.isRecent ? (
                        <Clock className="w-3.5 h-3.5 text-[var(--ng-faint)] shrink-0" />
                      ) : (
                        <TrendingUp className="w-3.5 h-3.5 text-[var(--ng-brand)] shrink-0" />
                      )}
                      <span className="truncate">{item.query}</span>
                    </span>
                    <span className="text-[11px] text-[var(--ng-faint)] shrink-0">
                      {item.category}
                    </span>
                  </button>
                ))}
                <div className="mt-1 border-t border-[var(--ng-line)]">
                  <button
                    type="button"
                    onClick={() => {
                      setTypingOpen(false);
                      onSearchSubmit(trimmedDraft);
                    }}
                    className="w-full px-3 py-2 text-left text-sm text-[var(--ng-ink-strong)] font-bold hover:bg-[var(--ng-fill)] flex items-center gap-2 cursor-pointer"
                  >
                    <Search className="w-4 h-4 text-[var(--ng-brand)] shrink-0" />
                    <span className="truncate">Search live web: “{trimmedDraft}”</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTypingOpen(false);
                      onToggleHighInfo(true);
                      onSearchSubmit(trimmedDraft);
                    }}
                    className="w-full px-3 py-2 text-left text-sm text-[var(--ng-ink-strong)] font-semibold hover:bg-[var(--ng-fill)] flex items-center gap-2 cursor-pointer"
                  >
                    <Info className="w-4 h-4 text-[var(--ng-brand)] shrink-0" />
                    <span className="truncate">Show High Info: “{trimmedDraft}”</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setTypingOpen(false);
                      onOpenBhotu(trimmedDraft);
                    }}
                    className="w-full px-3 py-2 text-left text-sm text-[var(--ng-brand)] font-semibold hover:bg-[var(--ng-fill)] flex items-center gap-2 cursor-pointer"
                  >
                    <img
                      src={PUNTE_AI_LOGO_SRC}
                      alt="PUNTE"
                      loading="eager"
                      decoding="sync"
                      className="w-4 h-4 rounded-full object-contain p-[1px] bg-white shrink-0"
                    />
                    <span className="truncate">Ask PUNTE (पुन्टे): “{trimmedDraft}”</span>
                  </button>
                </div>
              </div>
            )}

            {/* Search Icon Hub Popover: All Trending & Recent Searches (click, delete, search, auto-return) */}
            {iconHubOpen && (
              <div className="absolute top-[46px] left-0 right-0 rounded-2xl bg-[var(--ng-card)] border border-[var(--ng-line)] shadow-xl py-2.5 z-50 max-h-[70dvh] overflow-y-auto">
                <div className="px-3.5 pb-2 mb-1 border-b border-[var(--ng-line)] flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[var(--ng-ink-strong)] flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5 text-[var(--ng-brand)]" />
                    <span>All Trending &amp; Recent Searches</span>
                  </span>
                  <div className="flex items-center gap-2">
                    {dismissedTrends.length > 0 && (
                      <button
                        type="button"
                        onClick={onRestoreTrends}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--ng-brand)] hover:underline cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Restore all</span>
                      </button>
                    )}
                    {recentSearches.length > 0 && (
                      <button
                        type="button"
                        onClick={onClearRecent}
                        className="text-[11px] font-semibold text-[var(--ng-sub)] hover:text-[var(--ng-brand)] cursor-pointer"
                      >
                        Clear history
                      </button>
                    )}
                  </div>
                </div>

                {recentSearches.length > 0 && (
                  <div className="pb-1.5 mb-1 border-b border-[var(--ng-line)]">
                    <div className="px-3.5 py-1 text-[11px] font-semibold text-[var(--ng-faint)]">
                      Your Searches
                    </div>
                    {recentSearches.map((q) => (
                      <div
                        key={`hdr-rec-${q}`}
                        className="px-3.5 py-1.5 hover:bg-[var(--ng-fill)] flex items-center justify-between gap-2"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setDraft(q);
                            setIconHubOpen(false);
                            onSearchSubmit(q);
                          }}
                          className="flex-1 min-w-0 flex items-center gap-2 text-left text-sm text-[var(--ng-ink)] cursor-pointer"
                        >
                          <Clock className="w-3.5 h-3.5 text-[var(--ng-faint)] shrink-0" />
                          <span className="truncate font-medium">{q}</span>
                        </button>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setDraft(q);
                              setIconHubOpen(false);
                              onSearchSubmit(q);
                            }}
                            aria-label={`Search ${q}`}
                            title="Search"
                            className="w-7 h-7 rounded-full hover:bg-[var(--ng-fill-2)] text-[var(--ng-brand)] grid place-items-center cursor-pointer"
                          >
                            <Search className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveRecent(q)}
                            aria-label={`Delete ${q}`}
                            title="Delete"
                            className="w-7 h-7 rounded-full hover:bg-[var(--ng-fill-2)] text-[var(--ng-sub)] hover:text-[var(--ng-red)] grid place-items-center cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="px-3.5 py-1 text-[11px] font-semibold text-[var(--ng-faint)]">
                  Top Trending Searches ({visibleTrending.length})
                </div>
                {visibleTrending.map((item) => (
                  <div
                    key={`hdr-tr-${item.query}`}
                    className="px-3.5 py-1.5 hover:bg-[var(--ng-fill)] flex items-center justify-between gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setDraft(item.query);
                        setIconHubOpen(false);
                        onSearchSubmit(item.query);
                      }}
                      className="flex-1 min-w-0 flex items-center gap-2 text-left text-sm text-[var(--ng-ink)] cursor-pointer"
                    >
                      <TrendingUp className="w-3.5 h-3.5 text-[var(--ng-brand)] shrink-0" />
                      <span className="truncate font-medium">{item.query}</span>
                    </button>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setDraft(item.query);
                          setIconHubOpen(false);
                          onSearchSubmit(item.query);
                        }}
                        aria-label={`Search ${item.query}`}
                        title="Search"
                        className="w-7 h-7 rounded-full hover:bg-[var(--ng-fill-2)] text-[var(--ng-brand)] grid place-items-center cursor-pointer"
                      >
                        <Search className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDismissTrend(item.query)}
                        aria-label={`Delete ${item.query}`}
                        title="Delete"
                        className="w-7 h-7 rounded-full hover:bg-[var(--ng-fill-2)] text-[var(--ng-sub)] hover:text-[var(--ng-red)] grid place-items-center cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </form>
        )}

        <div className="flex items-center gap-2 shrink-0">
          {/* Transparent Glass Discover / Search / Translate Control with Optical Magnifying Lens */}
          <LayoutGroup id="header-glass-lens">
            <div
              role="group"
              aria-label="Space and language switcher"
              className="relative inline-flex items-center p-1 rounded-full bg-[var(--ng-card)]/45 dark:bg-black/25 backdrop-blur-md border border-[var(--ng-line)]/75 shadow-xs gap-0.5"
            >
              <div className="hidden md:inline-flex items-center gap-0.5">
                {(
                  [
                    { id: "discover", label: t.discover, Icon: Compass },
                    { id: "search", label: t.search, Icon: Search },
                  ] as const
                ).map(({ id, label, Icon }) => {
                  const active = space === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        if (space !== id) setLensShiftTick((n) => n + 1);
                        onChangeSpace(id);
                      }}
                      aria-pressed={active}
                      className={`relative inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[13px] font-bold whitespace-nowrap shrink-0 transition-transform duration-200 cursor-pointer hover:scale-[1.06] active:scale-[0.97] ${
                        active
                          ? "text-[var(--ng-brand)]"
                          : "text-[var(--ng-ink)] hover:bg-white/30 dark:hover:bg-white/10"
                      }`}
                    >
                      {active && (
                        <motion.span
                          key={`lens-${id}-${lensShiftTick}`}
                          layoutId="header-magnifier-lens"
                          transition={{
                            type: "spring",
                            stiffness: 430,
                            damping: 26,
                            mass: 0.75,
                          }}
                          className="absolute inset-0 rounded-full ng-magnifier-lens ng-lens-shift-pop pointer-events-none"
                          aria-hidden="true"
                        />
                      )}
                      <span
                        className={`relative z-10 inline-flex items-center gap-1.5 transition-transform duration-300 ${
                          active ? "scale-[1.09] font-extrabold" : "scale-100"
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{label}</span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  setLangLensTick((n) => n + 1);
                  onToggleLang();
                }}
                aria-pressed={lang === "ne"}
                title={lang === "en" ? "नेपालीमा अनुवाद गर्नुहोस्" : "Switch to English"}
                aria-label={lang === "en" ? "Translate to Nepali" : "Switch to English"}
                className={`relative w-8 h-8 rounded-full grid place-items-center shrink-0 transition-transform duration-200 cursor-pointer hover:scale-[1.09] active:scale-[0.96] ${
                  lang === "ne"
                    ? "text-[var(--ng-brand)]"
                    : "text-[var(--ng-ink-strong)] hover:bg-white/30 dark:hover:bg-white/10"
                }`}
              >
                {(lang === "ne" || langLensTick > 0) && (
                  <motion.span
                    key={`lang-lens-${langLensTick}`}
                    initial={{ scale: 0.85, opacity: lang === "ne" ? 1 : 0.9 }}
                    animate={{
                      scale: lang === "ne" ? 1.06 : 1,
                      opacity: lang === "ne" ? 1 : 0,
                    }}
                    transition={{ type: "spring", stiffness: 380, damping: 22 }}
                    className="absolute inset-0 rounded-full ng-magnifier-lens pointer-events-none"
                    aria-hidden="true"
                  />
                )}
                <Languages
                  className={`relative z-10 w-4 h-4 transition-transform duration-300 ${
                    lang === "ne" ? "scale-[1.14]" : "scale-100"
                  }`}
                />
              </button>
            </div>
          </LayoutGroup>

          <button
            type="button"
            onClick={onToggleDark}
            aria-label={darkMode ? "Switch to Day Mode" : "Switch to Night Mode"}
            title={darkMode ? "Day Mode" : "Night Mode"}
            className="w-9 h-9 rounded-full bg-[var(--ng-card)] border border-[var(--ng-line)] hover:bg-[var(--ng-fill)] text-[var(--ng-ink-strong)] grid place-items-center shadow-xs transition-colors cursor-pointer shrink-0"
          >
            {darkMode ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenAuth}
            aria-label={signedInUser ? `Signed in as ${signedInUser}` : t.signIn}
            title={signedInUser ? signedInUser : t.signIn}
            className="h-9 px-3.5 rounded-full bg-[var(--ng-brand)] hover:bg-[var(--ng-brand-hover)] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer shrink-0"
          >
            {signedInPhoto ? (
              <img
                src={signedInPhoto}
                alt={signedInUser || "User"}
                referrerPolicy="no-referrer"
                className="w-5 h-5 rounded-full object-cover border border-white/40 shrink-0"
              />
            ) : (
              <User className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline whitespace-nowrap max-w-[130px] truncate">
              {signedInUser || t.signIn}
            </span>
            <ChevronDown className="w-3 h-3 opacity-85 hidden sm:inline" />
          </button>
        </div>
      </div>
    </header>
  );
};
