import { useState, useEffect, useCallback, useRef } from "react";
import type { User } from "firebase/auth";
import { Header } from "./components/Header";
import { SearchHome } from "./components/SearchHome";
import { DiscoverPortal } from "./components/DiscoverPortal";
import { Footer } from "./components/Footer";
import { BhotuModal } from "./components/BhotuModal";
import { UtilityModals, ActiveModalType } from "./components/UtilityModals";
import { AuthPage } from "./components/AuthPage";
import { NotFoundPage } from "./components/NotFoundPage";
import { DeveloperPage } from "./components/DeveloperPage";
import {
  CompanyHomePage,
  BROWSER_SUBDOMAIN_URL,
  NLM_CHAT_URL,
  NLM_AGENT_URL,
  NLM_AGENT_SHORT_URL,
  NLM_LOGO_SRC,
  NLM_AGENT_LOGO_SRC,
} from "./components/CompanyHomePage";
import { NiguroLogo } from "./components/NiguroLogo";
import {
  CITIES_WEATHER,
  CityWeather,
  NEPSE_DATA,
  NepseData,
  LangCode,
  SpaceMode,
  SURGING_NEWS,
  SurgingStory,
  COPY,
  VERY_TRENDING_NEPAL,
  VERY_TRENDING_GLOBAL,
  TrendingSearchItem,
} from "./data/niguroData";
import { Compass, Search, Languages } from "lucide-react";
import { motion, LayoutGroup } from "motion/react";

import {
  fetchLiveTrendingResilient,
  fetchLiveCitiesWeather,
  fetchLiveNepse,
} from "./services/liveServices";
import {
  NepalBottomTemples,
  NepalFixedBottomRibbon,
} from "./components/NepalHeritageArt";
import {
  subscribeToAuthState,
  signInWithGoogle,
  signInWithEmail,
  signUpWithEmail,
  resetPasswordByEmail,
  resendVerificationEmail,
  reloadCurrentUser,
  signOutUser,
  loadOrCreateUserProfile,
  syncUserPreferences,
  fetchUserSearchHistory,
  saveUserSearch,
  seedInitialSearches,
  deleteUserSearch,
  clearUserSearchHistory,
  sanitizeVisibleSections,
  SyncedUserPreferences,
} from "./firebase";

const DEFAULT_SECTIONS: Record<string, boolean> = {
  today: true,
  intro: true,
  nepse: true,
  news: true,
  extra: true,
  services: true,
};

export type AppSearchTab =
  | "All"
  | "News"
  | "Videos"
  | "Images"
  | "Shopping"
  | "Maps"
  | "Facts"
  | "Nepal";

const VALID_APP_SEARCH_TABS = new Set<AppSearchTab>([
  "All",
  "News",
  "Videos",
  "Images",
  "Shopping",
  "Maps",
  "Facts",
  "Nepal",
]);

const VALID_APP_PATHS = new Set([
  "/",
  "/index.html",
  "/search",
  "/discover",
  "/auth",
  "/signin",
  "/login",
  "/signup",
  "/developer",
  "/developers",
  "/dev",
  "/docs",
  "/api-docs",
  "/browser",
  "/browsers",
  "/get-browser",
  "/download",
  "/nlm",
  "/agent",
]);

const DEVELOPER_PATHS = new Set([
  "/developer",
  "/developers",
  "/dev",
  "/docs",
  "/api-docs",
]);

const BROWSER_PATHS = new Set([
  "/browser",
  "/browsers",
  "/get-browser",
  "/download",
]);

function getActiveRootDomain(): string | null {
  if (typeof window === "undefined") return null;
  const stripped = window.location.hostname
    .trim()
    .toLowerCase()
    .replace(/^www\./i, "")
    .replace(/^(browser|browse|developer|dev)\./i, "");
  return stripped || null;
}

function isDeveloperSubdomain(hostname: string): boolean {
  const host = (hostname || "").trim().toLowerCase().replace(/^www\./i, "");
  return host.startsWith("developer.") || host.startsWith("dev.");
}

function isBrowserSubdomain(hostname: string): boolean {
  const host = (hostname || "").trim().toLowerCase().replace(/^www\./i, "");
  return host.startsWith("browser.") || host.startsWith("browse.");
}

function isNlmSubdomain(hostname: string): boolean {
  const host = (hostname || "").trim().toLowerCase().replace(/^www\./i, "");
  return host === "nlm.searlok.xyz";
}

function isAgentSubdomain(hostname: string): boolean {
  const host = (hostname || "").trim().toLowerCase().replace(/^www\./i, "");
  return host === "agent.nlm.searlok.xyz" || host === "agent.searlok.xyz";
}

function cleanDomainSearchInput(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/+$/, "");
}

function isDeveloperSearchQuery(raw: string): boolean {
  const cleaned = cleanDomainSearchInput(raw);
  if (!cleaned) return false;
  if (
    /^(developer|dev)\.(searlok(\.[a-z0-9-]+)*|cc\.cd|mydomainname(\.[a-z0-9-]+)*|mydomain(\.[a-z0-9-]+)*|yourdomain(\.[a-z0-9-]+)*)$/i.test(
      cleaned
    )
  ) {
    return true;
  }
  const rootDomain = getActiveRootDomain();
  return Boolean(
    rootDomain &&
      (cleaned === `developer.${rootDomain}` || cleaned === `dev.${rootDomain}`)
  );
}

function isBrowserSearchQuery(raw: string): boolean {
  const cleaned = cleanDomainSearchInput(raw);
  if (!cleaned) return false;
  if (
    /^(browser|browse)\.(searlok(\.[a-z0-9-]+)*|cc\.cd|mydomainname(\.[a-z0-9-]+)*|mydomain(\.[a-z0-9-]+)*|yourdomain(\.[a-z0-9-]+)*)$/i.test(
      cleaned
    )
  ) {
    return true;
  }
  if (
    cleaned === "/browser" ||
    cleaned === "/browsers" ||
    cleaned === "/get-browser" ||
    /^[a-z0-9.-]+\/(browser|browsers|get-browser)$/i.test(cleaned)
  ) {
    return true;
  }
  const rootDomain = getActiveRootDomain();
  return Boolean(
    rootDomain &&
      (cleaned === `browser.${rootDomain}` ||
        cleaned === `browse.${rootDomain}` ||
        cleaned === `${rootDomain}/browser` ||
        cleaned === `${rootDomain}/browsers`)
  );
}

function readRouteUrlState(): {
  q: string;
  tab: AppSearchTab;
  notFoundPath: string | null;
  initialSpace: SpaceMode;
  initialAuth: boolean;
  initialDeveloper: boolean;
  initialCompanyHome: boolean;
  shouldRedirectBrowser: boolean;
  shouldRedirectNlm: boolean;
  shouldRedirectAgent: boolean;
} {
  if (typeof window === "undefined") {
    return {
      q: "",
      tab: "All",
      notFoundPath: null,
      initialSpace: "search",
      initialAuth: false,
      initialDeveloper: false,
      initialCompanyHome: false,
      shouldRedirectBrowser: false,
      shouldRedirectNlm: false,
      shouldRedirectAgent: false,
    };
  }
  try {
    const rawPathname = window.location.pathname || "/";
    const normPath = rawPathname.replace(/\/+$/, "").toLowerCase() || "/";
    const params = new URLSearchParams(window.location.search);
    const rawQ = (params.get("q") || params.get("query") || "").trim();
    const rawTab = (params.get("tab") || "").trim();
    const normalizedTab = Array.from(VALID_APP_SEARCH_TABS).find(
      (t) => t.toLowerCase() === rawTab.toLowerCase()
    );
    const onDevHost = isDeveloperSubdomain(window.location.hostname);
    const onBrowserHost = isBrowserSubdomain(window.location.hostname);
    const onNlmHost = isNlmSubdomain(window.location.hostname);
    const onAgentHost = isAgentSubdomain(window.location.hostname);

    if (onBrowserHost && (normPath === "/" || normPath === "/index.html") && !rawQ) {
      return {
        q: "",
        tab: "All",
        notFoundPath: null,
        initialSpace: "search",
        initialAuth: false,
        initialDeveloper: false,
        initialCompanyHome: false,
        shouldRedirectBrowser: false,
        shouldRedirectNlm: false,
        shouldRedirectAgent: false,
      };
    }

    if (onDevHost && (normPath === "/" || normPath === "/index.html") && !rawQ) {
      return {
        q: "",
        tab: "All",
        notFoundPath: null,
        initialSpace: "search",
        initialAuth: false,
        initialDeveloper: true,
        initialCompanyHome: false,
        shouldRedirectBrowser: false,
        shouldRedirectNlm: false,
        shouldRedirectAgent: false,
      };
    }

    if (normPath === "/nlm") {
      return {
        q: "",
        tab: "All",
        notFoundPath: null,
        initialSpace: "search",
        initialAuth: false,
        initialDeveloper: false,
        initialCompanyHome: false,
        shouldRedirectBrowser: false,
        shouldRedirectNlm: !onNlmHost,
        shouldRedirectAgent: false,
      };
    }

    if (normPath === "/agent") {
      return {
        q: "",
        tab: "All",
        notFoundPath: null,
        initialSpace: "search",
        initialAuth: false,
        initialDeveloper: false,
        initialCompanyHome: false,
        shouldRedirectBrowser: false,
        shouldRedirectNlm: false,
        shouldRedirectAgent: !onAgentHost,
      };
    }

    if (BROWSER_PATHS.has(normPath) || isBrowserSearchQuery(rawQ)) {
      return {
        q: isBrowserSearchQuery(rawQ) ? "" : rawQ,
        tab: normalizedTab || "All",
        notFoundPath: null,
        initialSpace: "search",
        initialAuth: false,
        initialDeveloper: false,
        initialCompanyHome: false,
        shouldRedirectBrowser: !onBrowserHost,
        shouldRedirectNlm: false,
        shouldRedirectAgent: false,
      };
    }

    if (DEVELOPER_PATHS.has(normPath) || isDeveloperSearchQuery(rawQ)) {
      return {
        q: "",
        tab: "All",
        notFoundPath: null,
        initialSpace: "search",
        initialAuth: false,
        initialDeveloper: true,
        initialCompanyHome: false,
        shouldRedirectBrowser: false,
        shouldRedirectNlm: false,
        shouldRedirectAgent: false,
      };
    }

    if (!VALID_APP_PATHS.has(normPath)) {
      return {
        q: "",
        tab: "All",
        notFoundPath: `${rawPathname}${window.location.search}`,
        initialSpace: "search",
        initialAuth: false,
        initialDeveloper: false,
        initialCompanyHome: false,
        shouldRedirectBrowser: false,
        shouldRedirectNlm: false,
        shouldRedirectAgent: false,
      };
    }

    const isRootCompanyLanding =
      !onBrowserHost &&
      !onDevHost &&
      !rawQ &&
      (normPath === "/" || normPath === "/index.html");

    return {
      q: rawQ,
      tab: normalizedTab || "All",
      notFoundPath: null,
      initialSpace: normPath === "/discover" ? "discover" : "search",
      initialAuth:
        normPath === "/auth" ||
        normPath === "/signin" ||
        normPath === "/login" ||
        normPath === "/signup",
      initialDeveloper: false,
      initialCompanyHome: isRootCompanyLanding,
      shouldRedirectBrowser: false,
      shouldRedirectNlm: false,
      shouldRedirectAgent: false,
    };
  } catch {
    return {
      q: "",
      tab: "All",
      notFoundPath: null,
      initialSpace: "search",
      initialAuth: false,
      initialDeveloper: false,
      initialCompanyHome: false,
      shouldRedirectBrowser: false,
      shouldRedirectNlm: false,
      shouldRedirectAgent: false,
    };
  }
}

function syncSearchUrl(
  q: string,
  tab: AppSearchTab = "All",
  mode: "push" | "replace" = "push"
) {
  if (typeof window === "undefined") return;
  try {
    const clean = q.trim();
    const targetUrl = (() => {
      if (!clean) return "/";
      const params = new URLSearchParams();
      params.set("q", clean);
      if (tab !== "All") {
        params.set("tab", tab);
      }
      return `/?${params.toString()}`;
    })();
    const currentUrl = `${window.location.pathname}${window.location.search}`;
    if (currentUrl === targetUrl) return;
    window.history[mode === "push" ? "pushState" : "replaceState"](
      { q: clean, tab },
      "",
      targetUrl
    );
  } catch {
    // Ignore history restrictions in sandboxed environments
  }
}

export default function App() {
  const [initialUrl] = useState(() => readRouteUrlState());
  const [notFoundPath, setNotFoundPath] = useState<string | null>(
    initialUrl.notFoundPath
  );
  const [space, setSpace] = useState<SpaceMode>(initialUrl.initialSpace);
  const [lang, setLang] = useState<LangCode>("en");
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem("ng_dark") === "1";
    } catch {
      return false;
    }
  });
  const [themeRolling, setThemeRolling] = useState(false);
  const [mobLensTick, setMobLensTick] = useState(0);
  const [mobLangTick, setMobLangTick] = useState(0);
  const [searchQuery, setSearchQuery] = useState<string>(initialUrl.q);
  const [searchTab, setSearchTab] = useState<AppSearchTab>(initialUrl.tab);
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("ng_recent_q");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Closeable UI preferences & High Info mode
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [trendsOpen, setTrendsOpen] = useState<boolean>(true);
  const [infoCardOpen, setInfoCardOpen] = useState<boolean>(true);
  const [highInfoMode, setHighInfoMode] = useState<boolean>(false);

  // Live Trending Searches shared across Search Home and Header Search Icon
  const [nepalTrends, setNepalTrends] = useState<TrendingSearchItem[]>(VERY_TRENDING_NEPAL);
  const [globalTrends, setGlobalTrends] = useState<TrendingSearchItem[]>(VERY_TRENDING_GLOBAL);
  const [trendsUpdatedAt, setTrendsUpdatedAt] = useState<string>("Live now");
  const [trendsLoading, setTrendsLoading] = useState(false);
  const [dismissedTrends, setDismissedTrends] = useState<string[]>([]);

  // Live Real-Time Nepal Weather & Live Daily NEPSE
  const [citiesWeather, setCitiesWeather] = useState<CityWeather[]>(CITIES_WEATHER);
  const [selectedCity, setSelectedCity] = useState<CityWeather>(CITIES_WEATHER[0]);
  const [nepseData, setNepseData] = useState<NepseData>(NEPSE_DATA);
  const [nepseLoading, setNepseLoading] = useState(false);

  const fetchLiveTrending = useCallback(async (force = false) => {
    setTrendsLoading(true);
    try {
      const json = await fetchLiveTrendingResilient(force);
      if (Array.isArray(json.nepal) && json.nepal.length > 0) {
        setNepalTrends(json.nepal);
      }
      if (Array.isArray(json.global) && json.global.length > 0) {
        setGlobalTrends(json.global);
      }
      if (json.updatedAt) {
        setTrendsUpdatedAt(json.updatedAt);
      }
      if (force) {
        setDismissedTrends([]);
      }
    } catch {
      // Keep curated live fallback if offline
    } finally {
      setTrendsLoading(false);
    }
  }, []);

  const refreshLiveWeather = useCallback(async () => {
    try {
      const liveCities = await fetchLiveCitiesWeather();
      if (liveCities && liveCities.length > 0) {
        setCitiesWeather(liveCities);
        setSelectedCity((prev) => {
          if (prev.city === "Your Location") return prev;
          return liveCities.find((c) => c.city === prev.city) || liveCities[0];
        });
      }
    } catch {
      // Keep initial fallback
    }
  }, []);

  const refreshLiveNepse = useCallback(async (force = false) => {
    setNepseLoading(true);
    try {
      const liveNepse = await fetchLiveNepse(force);
      if (liveNepse && liveNepse.index) {
        setNepseData(liveNepse);
      }
    } catch {
      // Keep current NEPSE data
    } finally {
      setNepseLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLiveTrending(false);
    refreshLiveWeather();
    refreshLiveNepse(false);

    const wxTimer = window.setInterval(refreshLiveWeather, 10 * 60 * 1000);
    const nepseTimer = window.setInterval(() => refreshLiveNepse(false), 60 * 1000);
    return () => {
      window.clearInterval(wxTimer);
      window.clearInterval(nepseTimer);
    };
  }, [fetchLiveTrending, refreshLiveWeather, refreshLiveNepse]);

  const [visibleSections, setVisibleSections] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem("ng_sections");
      return saved ? { ...DEFAULT_SECTIONS, ...JSON.parse(saved) } : DEFAULT_SECTIONS;
    } catch {
      return DEFAULT_SECTIONS;
    }
  });
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [cloudHydratedUid, setCloudHydratedUid] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [showAuthPage, setShowAuthPage] = useState(initialUrl.initialAuth);
  const [showDeveloperPage, setShowDeveloperPage] = useState(
    initialUrl.initialDeveloper
  );
  const [showCompanyHome, setShowCompanyHome] = useState(
    initialUrl.initialCompanyHome
  );
  const [redirectingToBrowser, setRedirectingToBrowser] = useState(
    initialUrl.shouldRedirectBrowser
  );
  const [redirectingToNlm, setRedirectingToNlm] = useState(
    initialUrl.shouldRedirectNlm
  );
  const [redirectingToAgent, setRedirectingToAgent] = useState(
    initialUrl.shouldRedirectAgent
  );
  const [asyncError, setAsyncError] = useState<Error | null>(null);

  const lastSyncedPrefsRef = useRef<string>("");
  const latestLocalRef = useRef<{
    prefs: SyncedUserPreferences;
    recentSearches: string[];
    citiesWeather: CityWeather[];
  }>({
    prefs: {
      lang,
      darkMode,
      selectedCity: selectedCity.city,
      highInfoMode,
      visibleSections: sanitizeVisibleSections(visibleSections),
    },
    recentSearches,
    citiesWeather,
  });

  latestLocalRef.current = {
    prefs: {
      lang,
      darkMode,
      selectedCity: selectedCity.city,
      highInfoMode,
      visibleSections: sanitizeVisibleSections(visibleSections),
    },
    recentSearches,
    citiesWeather,
  };

  const [bhotuState, setBhotuState] = useState<{ open: boolean; prompt?: string }>({
    open: false,
  });
  const [activeModal, setActiveModal] = useState<ActiveModalType>(null);

  if (asyncError) {
    throw asyncError;
  }

  useEffect(() => {
    let active = true;
    const unsubscribe = subscribeToAuthState(async (user) => {
      if (!active) return;
      setAuthReady(true);
      setFirebaseUser(user);

      if (!user) {
        setCloudHydratedUid(null);
        lastSyncedPrefsRef.current = "";
        return;
      }

      if (!user.emailVerified) {
        setCloudHydratedUid(null);
        return;
      }

      try {
        const snapshot = latestLocalRef.current;
        const { preferences, isNew } = await loadOrCreateUserProfile(
          user,
          snapshot.prefs
        );
        if (!active) return;

        lastSyncedPrefsRef.current = JSON.stringify(preferences);
        setLang(preferences.lang);
        setDarkMode(preferences.darkMode);
        setHighInfoMode(preferences.highInfoMode);
        setVisibleSections(preferences.visibleSections);

        const matchedCity = snapshot.citiesWeather.find(
          (c) => c.city.toLowerCase() === preferences.selectedCity.toLowerCase()
        );
        if (matchedCity) {
          setSelectedCity(matchedCity);
        }

        if (isNew && snapshot.recentSearches.length > 0) {
          await seedInitialSearches(user.uid, snapshot.recentSearches);
        } else {
          const cloudSearches = await fetchUserSearchHistory(user.uid);
          if (!active) return;
          if (cloudSearches.length > 0) {
            setRecentSearches(cloudSearches);
            try {
              localStorage.setItem("ng_recent_q", JSON.stringify(cloudSearches));
            } catch {}
          }
        }

        if (active) {
          setCloudHydratedUid(user.uid);
        }
      } catch (err) {
        if (!active) return;
        console.warn("[SearLok Cloud Hydration]", err);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!authReady || !firebaseUser || cloudHydratedUid !== firebaseUser.uid) {
      return;
    }
    const currentPrefs: SyncedUserPreferences = {
      lang,
      darkMode,
      selectedCity: selectedCity.city,
      highInfoMode,
      visibleSections: sanitizeVisibleSections(visibleSections),
    };
    const serialized = JSON.stringify(currentPrefs);
    if (serialized === lastSyncedPrefsRef.current) {
      return;
    }

    const timer = window.setTimeout(() => {
      syncUserPreferences(firebaseUser.uid, currentPrefs)
        .then(() => {
          lastSyncedPrefsRef.current = serialized;
        })
        .catch((err) => {
          console.warn("[SearLok Cloud Prefs Sync]", err);
        });
    }, 1200);

    return () => window.clearTimeout(timer);
  }, [
    authReady,
    firebaseUser,
    cloudHydratedUid,
    lang,
    darkMode,
    selectedCity.city,
    highInfoMode,
    visibleSections,
  ]);

  // Sync browser document title and Back/Forward history navigation with Google-style ?q= URLs, Developer & 404 routes
  useEffect(() => {
    if (redirectingToBrowser) {
      document.title = "Redirecting to SearLok Browser…";
    } else if (redirectingToNlm) {
      document.title = "Redirecting to NLM Chat…";
    } else if (redirectingToAgent) {
      document.title = "Redirecting to NLM Agent…";
    } else if (showDeveloperPage) {
      document.title = "SearLok Developers — APIs & Search Docs";
    } else if (notFoundPath) {
      document.title = "Error 404 (Not Found)!! — SearLok";
    } else if (searchQuery.trim()) {
      document.title = `${searchQuery.trim()} - SearLok Search`;
    } else if (showCompanyHome) {
      document.title = "SEARLOK — Built in Nepal. Made for the World.";
    } else {
      document.title = "SearLok — Nepal's Search Engine & Internet Portal";
    }
  }, [redirectingToBrowser, redirectingToNlm, redirectingToAgent, showDeveloperPage, notFoundPath, searchQuery, showCompanyHome]);

  useEffect(() => {
    if (!redirectingToBrowser) return;
    const timer = window.setTimeout(() => {
      try {
        window.location.assign(BROWSER_SUBDOMAIN_URL);
      } catch {
        // Fallback link stays visible in UI if iframe blocks navigation
      }
    }, 60);
    return () => window.clearTimeout(timer);
  }, [redirectingToBrowser]);

  useEffect(() => {
    if (!redirectingToNlm) return;
    const timer = window.setTimeout(() => {
      try {
        window.location.assign(NLM_CHAT_URL);
      } catch {
        // Fallback link stays visible in UI if iframe blocks navigation
      }
    }, 60);
    return () => window.clearTimeout(timer);
  }, [redirectingToNlm]);

  useEffect(() => {
    if (!redirectingToAgent) return;
    const timer = window.setTimeout(() => {
      try {
        window.location.assign(NLM_AGENT_URL);
      } catch {
        // Fallback link stays visible in UI if iframe blocks navigation
      }
    }, 60);
    return () => window.clearTimeout(timer);
  }, [redirectingToAgent]);

  useEffect(() => {
    const onPopState = () => {
      const next = readRouteUrlState();
      setRedirectingToBrowser(next.shouldRedirectBrowser);
      setRedirectingToNlm(next.shouldRedirectNlm);
      setRedirectingToAgent(next.shouldRedirectAgent);
      setNotFoundPath(next.notFoundPath);
      setShowDeveloperPage(next.initialDeveloper);
      setShowCompanyHome(next.initialCompanyHome);
      setSearchQuery(next.q);
      setSearchTab(next.tab);
      setShowAuthPage(next.initialAuth);
      if (next.initialSpace) {
        setSpace(next.initialSpace);
      }
      if (next.q) {
        setSpace("search");
        setShowAuthPage(false);
        setShowDeveloperPage(false);
        setShowCompanyHome(false);
      }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    try {
      localStorage.setItem("ng_dark", darkMode ? "1" : "0");
    } catch {}
  }, [darkMode]);

  const handleToggleDark = () => {
    const applyToggle = () => setDarkMode((d) => !d);
    const docAny = document as Document & {
      startViewTransition?: (cb: () => void) => { finished: Promise<void> };
    };
    if (typeof docAny.startViewTransition === "function") {
      docAny.startViewTransition(applyToggle);
      return;
    }
    setThemeRolling(true);
    applyToggle();
    window.setTimeout(() => setThemeRolling(false), 620);
  };

  const handleOpenDevelopers = () => {
    setAuthError(null);
    setAuthNotice(null);
    setShowAuthPage(false);
    setNotFoundPath(null);
    setSearchQuery("");
    setSearchTab("All");
    setShowDeveloperPage(true);
    try {
      if (
        window.location.pathname !== "/developer" &&
        !isDeveloperSubdomain(window.location.hostname)
      ) {
        window.history.pushState({ developer: true }, "", "/developer");
      }
    } catch {}
  };

  const handleOpenBrowser = () => {
    setAuthError(null);
    setAuthNotice(null);
    setShowAuthPage(false);
    setShowDeveloperPage(false);
    setNotFoundPath(null);
    setSearchQuery("");
    setSearchTab("All");
    setSpace("search");
    if (typeof window !== "undefined" && !isBrowserSubdomain(window.location.hostname)) {
      setShowCompanyHome(false);
      setRedirectingToBrowser(true);
      try {
        window.location.assign(BROWSER_SUBDOMAIN_URL);
      } catch {
        // Fallback screen provides direct anchor link
      }
      return;
    }
    setShowCompanyHome(false);
    syncSearchUrl("", "All", "push");
  };

  const handleSearchSubmit = (q: string, tabOverride?: AppSearchTab) => {
    const clean = q.trim();
    if (!clean) return;
    if (isBrowserSearchQuery(clean)) {
      handleOpenBrowser();
      return;
    }
    if (isDeveloperSearchQuery(clean)) {
      handleOpenDevelopers();
      return;
    }
    const nextTab: AppSearchTab = tabOverride ?? "All";
    setRedirectingToBrowser(false);
    setNotFoundPath(null);
    setShowDeveloperPage(false);
    setShowCompanyHome(false);
    setSearchQuery(clean);
    setSearchTab(nextTab);
    setSpace("search");
    syncSearchUrl(clean, nextTab, "push");
    setDismissedTrends((prev) =>
      prev.filter((item) => item.toLowerCase() !== clean.toLowerCase())
    );
    setRecentSearches((prev) => {
      const next = [clean, ...prev.filter((item) => item.toLowerCase() !== clean.toLowerCase())].slice(0, 12);
      try {
        localStorage.setItem("ng_recent_q", JSON.stringify(next));
      } catch {}
      return next;
    });
    if (authReady && firebaseUser && cloudHydratedUid === firebaseUser.uid) {
      saveUserSearch(firebaseUser.uid, clean, nextTab.toLowerCase()).catch((err) => {
        console.warn("[SearLok Search History Sync]", err);
      });
    }
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    setSearchTab("All");
    syncSearchUrl("", "All", "push");
  };

  const handleSearchTabChange = (nextTab: AppSearchTab) => {
    setSearchTab(nextTab);
    if (searchQuery.trim()) {
      syncSearchUrl(searchQuery, nextTab, "push");
    }
  };

  const handleToggleHighInfo = (forceOn?: boolean) => {
    setHighInfoMode((prev) => {
      const next = typeof forceOn === "boolean" ? forceOn : !prev;
      if (next) setInfoCardOpen(true);
      return next;
    });
  };

  const handleRemoveRecent = (q: string) => {
    setRecentSearches((prev) => {
      const next = prev.filter((item) => item !== q);
      try {
        localStorage.setItem("ng_recent_q", JSON.stringify(next));
      } catch {}
      return next;
    });
    if (authReady && firebaseUser && cloudHydratedUid === firebaseUser.uid) {
      deleteUserSearch(firebaseUser.uid, q).catch((err) => {
        console.warn("[SearLok Delete Search Sync]", err);
      });
    }
  };

  const handleClearRecent = () => {
    setRecentSearches([]);
    try {
      localStorage.removeItem("ng_recent_q");
    } catch {}
    if (authReady && firebaseUser && cloudHydratedUid === firebaseUser.uid) {
      clearUserSearchHistory(firebaseUser.uid).catch((err) => {
        console.warn("[SearLok Clear History Sync]", err);
      });
    }
  };

  const handleDismissTrend = (query: string) => {
    setDismissedTrends((prev) => (prev.includes(query) ? prev : [...prev, query]));
  };

  const handleRestoreTrends = () => {
    setDismissedTrends([]);
  };

  const handleOpenTool = (tool: string) => {
    if (tool === "browser") {
      handleOpenBrowser();
      return;
    }
    if (tool === "developer") {
      handleOpenDevelopers();
      return;
    }
    if (tool === "bhotu") {
      setBhotuState({ open: true });
      return;
    }
    if (tool === "menu") {
      setActiveModal({ type: "menu" });
      return;
    }
    if (tool === "weather") {
      setActiveModal({ type: "weather" });
      return;
    }
    if (tool === "patro") {
      setActiveModal({ type: "patro" });
      return;
    }
    if (tool === "nepse") {
      setActiveModal({ type: "nepse" });
      return;
    }
    if (tool === "rates") {
      setActiveModal({ type: "rates" });
      return;
    }
    if (tool === "forex") {
      setActiveModal({ type: "forex" });
      return;
    }
    if (tool === "unicode") {
      setActiveModal({ type: "unicode" });
      return;
    }
    if (tool === "auth") {
      setAuthError(null);
      setAuthNotice(null);
      setActiveModal(null);
      setShowAuthPage(true);
      return;
    }
    if (tool === "news") {
      setActiveModal({ type: "story", story: SURGING_NEWS[0] });
      return;
    }
    if (tool.startsWith("news-")) {
      const rank = Number(tool.split("-")[1]);
      const found = SURGING_NEWS.find((s) => s.rank === rank) || SURGING_NEWS[0];
      setActiveModal({ type: "story", story: found });
      return;
    }
    const niceTitle =
      tool.charAt(0).toUpperCase() + tool.slice(1).replace(/-/g, " ");
    setActiveModal({ type: "info", title: `SearLok ${niceTitle}` });
  };

  const handleToggleSection = (key: string) => {
    setVisibleSections((prev) => {
      const next = { ...prev, [key]: !(prev[key] !== false) };
      try {
        localStorage.setItem("ng_sections", JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const handleResetSections = () => {
    setVisibleSections(DEFAULT_SECTIONS);
    try {
      localStorage.setItem("ng_sections", JSON.stringify(DEFAULT_SECTIONS));
    } catch {}
  };

  const formatAuthError = (err: unknown, fallback: string) => {
    const msg = err instanceof Error ? err.message : fallback;
    if (msg.includes("auth/operation-not-allowed")) {
      return "Email/Password sign-in is not enabled yet in Firebase Console (Authentication → Sign-in method). Use Continue with Google, or enable Email/Password in Firebase Console.";
    }
    if (
      msg.includes("auth/invalid-credential") ||
      msg.includes("auth/wrong-password") ||
      msg.includes("auth/user-not-found")
    ) {
      return "Invalid email or password. Please check your details and try again.";
    }
    if (msg.includes("auth/email-already-in-use")) {
      return "An account with this email already exists. Switch to Sign In instead.";
    }
    if (msg.includes("auth/weak-password")) {
      return "Password should be at least 6 characters long.";
    }
    if (msg.includes("auth/invalid-email")) {
      return "Please enter a valid email address.";
    }
    if (msg.includes("auth/too-many-requests")) {
      return "Too many attempts. Please wait a moment and try again.";
    }
    if (msg.includes("popup-closed-by-user") || msg.includes("cancelled-popup-request")) {
      return "Google sign-in popup was closed before finishing.";
    }
    return msg;
  };

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setAuthNotice(null);
    setAuthLoading(true);
    try {
      await signInWithGoogle();
      setActiveModal(null);
      setShowAuthPage(false);
    } catch (err) {
      setAuthError(formatAuthError(err, "Could not complete Google sign-in."));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleEmailSignIn = async (email: string, password: string) => {
    setAuthError(null);
    setAuthNotice(null);
    setAuthLoading(true);
    try {
      const user = await signInWithEmail(email, password);
      if (user.emailVerified) {
        setShowAuthPage(false);
      } else {
        setAuthNotice(
          "Signed in! Verify the link sent to your email address to turn on cloud sync."
        );
      }
    } catch (err) {
      setAuthError(formatAuthError(err, "Could not sign in with email."));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleEmailSignUp = async (
    fullName: string,
    email: string,
    password: string
  ) => {
    setAuthError(null);
    setAuthNotice(null);
    setAuthLoading(true);
    try {
      await signUpWithEmail(fullName, email, password);
      setAuthNotice(
        "Account created! Check your inbox for a verification link so cloud sync can activate."
      );
    } catch (err) {
      setAuthError(formatAuthError(err, "Could not create your account."));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleResetPassword = async (email: string) => {
    setAuthError(null);
    setAuthNotice(null);
    setAuthLoading(true);
    try {
      await resetPasswordByEmail(email);
      setAuthNotice("Password reset link sent! Check your email inbox.");
    } catch (err) {
      setAuthError(formatAuthError(err, "Could not send password reset email."));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleResendVerification = async () => {
    setAuthError(null);
    setAuthNotice(null);
    setAuthLoading(true);
    try {
      await resendVerificationEmail();
      setAuthNotice("Verification email sent! Please check your inbox and spam folder.");
    } catch (err) {
      setAuthError(formatAuthError(err, "Could not resend verification email."));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRefreshVerification = async () => {
    setAuthError(null);
    setAuthNotice(null);
    setAuthLoading(true);
    try {
      const refreshed = await reloadCurrentUser();
      if (refreshed && refreshed.emailVerified) {
        setFirebaseUser(refreshed);
        const snapshot = latestLocalRef.current;
        const { preferences, isNew } = await loadOrCreateUserProfile(
          refreshed,
          snapshot.prefs
        );
        lastSyncedPrefsRef.current = JSON.stringify(preferences);
        setLang(preferences.lang);
        setDarkMode(preferences.darkMode);
        setHighInfoMode(preferences.highInfoMode);
        setVisibleSections(preferences.visibleSections);
        if (isNew && snapshot.recentSearches.length > 0) {
          await seedInitialSearches(refreshed.uid, snapshot.recentSearches);
        } else {
          const cloudSearches = await fetchUserSearchHistory(refreshed.uid);
          if (cloudSearches.length > 0) {
            setRecentSearches(cloudSearches);
            try {
              localStorage.setItem("ng_recent_q", JSON.stringify(cloudSearches));
            } catch {}
          }
        }
        setCloudHydratedUid(refreshed.uid);
        setAuthNotice("Email verified! Cloud sync is now active.");
      } else {
        setAuthError("Email is not verified yet. Please click the link in your email first.");
      }
    } catch (err) {
      setAuthError(formatAuthError(err, "Could not refresh account status."));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    setAuthError(null);
    setAuthNotice(null);
    setAuthLoading(true);
    try {
      await signOutUser();
    } finally {
      setAuthLoading(false);
    }
  };

  const signedInUser = firebaseUser
    ? firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "SearLok User"
    : null;
  const signedInEmail = firebaseUser?.email || null;
  const signedInPhoto = firebaseUser?.photoURL || null;

  const t = COPY[lang];

  if (redirectingToNlm) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center px-6 bg-[var(--ng-canvas)] text-[var(--ng-ink)]">
        <div className="max-w-md w-full rounded-2xl border border-[var(--ng-line)] bg-[var(--ng-card)] p-8 text-center shadow-[0_18px_48px_-24px_rgba(234,88,12,0.28)]">
          <div className="flex justify-center mb-5">
            <div className="h-14 w-14 rounded-2xl bg-white border border-black/10 p-2 shadow-sm flex items-center justify-center">
              <img
                src={NLM_LOGO_SRC}
                alt="NLM Logo"
                className="h-full w-full object-contain"
              />
            </div>
          </div>
          <h1 className="font-ng-head text-2xl font-bold text-[var(--ng-ink-strong)]">
            Opening NLM Chat…
          </h1>
          <p className="mt-2.5 text-[14px] leading-relaxed text-[var(--ng-sub)]">
            Redirecting you to{" "}
            <span className="font-semibold text-[var(--ng-ink-strong)]">
              nlm.searlok.xyz
            </span>
            . If your browser does not redirect automatically, continue below.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href={NLM_CHAT_URL}
              target="_top"
              rel="noopener noreferrer"
              className="w-full sm:w-auto h-10 px-5 rounded-xl bg-[#0D0D0D] hover:bg-[#27272A] text-white text-[13.5px] font-semibold inline-flex items-center justify-center transition-colors"
            >
              Continue to NLM Chat
            </a>
            <button
              type="button"
              onClick={() => {
                setRedirectingToNlm(false);
                setShowCompanyHome(
                  typeof window !== "undefined" &&
                    !isBrowserSubdomain(window.location.hostname)
                );
                syncSearchUrl("", "All", "push");
              }}
              className="w-full sm:w-auto h-10 px-4 rounded-xl border border-[var(--ng-line)] hover:border-[var(--ng-brand)]/45 text-[13.5px] font-semibold text-[var(--ng-ink-strong)] cursor-pointer transition-colors"
            >
              Stay on SearLok
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (redirectingToAgent) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center px-6 bg-[var(--ng-canvas)] text-[var(--ng-ink)]">
        <div className="max-w-md w-full rounded-2xl border border-[var(--ng-line)] bg-[var(--ng-card)] p-8 text-center shadow-[0_18px_48px_-24px_rgba(13,13,13,0.22)]">
          <div className="flex justify-center mb-5">
            <div className="h-14 w-14 rounded-2xl bg-white border border-black/10 p-2 shadow-sm flex items-center justify-center">
              <img
                src={NLM_AGENT_LOGO_SRC}
                alt="NLM Agent Logo"
                className="h-full w-full object-contain"
              />
            </div>
          </div>
          <h1 className="font-ng-head text-2xl font-bold text-[var(--ng-ink-strong)]">
            Opening NLM Agent…
          </h1>
          <p className="mt-2.5 text-[14px] leading-relaxed text-[var(--ng-sub)]">
            Redirecting you to{" "}
            <span className="font-semibold text-[var(--ng-ink-strong)]">
              agent.nlm.searlok.xyz
            </span>{" "}
            (also available at{" "}
            <a
              href={NLM_AGENT_SHORT_URL}
              target="_top"
              rel="noopener noreferrer"
              className="font-semibold underline underline-offset-2 text-[var(--ng-ink-strong)]"
            >
              agent.searlok.xyz
            </a>
            ).
          </p>
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href={NLM_AGENT_URL}
              target="_top"
              rel="noopener noreferrer"
              className="w-full sm:w-auto h-10 px-5 rounded-xl bg-[#0D0D0D] hover:bg-[#27272A] text-white text-[13.5px] font-semibold inline-flex items-center justify-center transition-colors"
            >
              Open NLM Agent
            </a>
            <button
              type="button"
              onClick={() => {
                setRedirectingToAgent(false);
                setShowCompanyHome(
                  typeof window !== "undefined" &&
                    !isBrowserSubdomain(window.location.hostname)
                );
                syncSearchUrl("", "All", "push");
              }}
              className="w-full sm:w-auto h-10 px-4 rounded-xl border border-[var(--ng-line)] hover:border-[var(--ng-brand)]/45 text-[13.5px] font-semibold text-[var(--ng-ink-strong)] cursor-pointer transition-colors"
            >
              Stay on SearLok
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (redirectingToBrowser) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center px-6 bg-[var(--ng-canvas)] text-[var(--ng-ink)]">
        <div className="max-w-md w-full rounded-2xl border border-[var(--ng-line)] bg-[var(--ng-card)] p-8 text-center shadow-[0_18px_48px_-24px_rgba(225,10,23,0.3)]">
          <div className="flex justify-center mb-5">
            <NiguroLogo size="sm" />
          </div>
          <h1 className="font-ng-head text-2xl font-bold text-[var(--ng-ink-strong)]">
            Opening SearLok Browser…
          </h1>
          <p className="mt-2.5 text-[14px] leading-relaxed text-[var(--ng-sub)]">
            Redirecting you to{" "}
            <span className="font-semibold text-[var(--ng-ink-strong)]">
              www.browser.searlok.xyz
            </span>
            . If your browser does not redirect automatically, continue below.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <a
              href={BROWSER_SUBDOMAIN_URL}
              target="_top"
              rel="noopener noreferrer"
              className="w-full sm:w-auto h-10 px-5 rounded-xl bg-[var(--ng-brand)] hover:bg-[var(--ng-brand-hover)] text-white text-[13.5px] font-semibold inline-flex items-center justify-center transition-colors"
            >
              Continue to www.browser.searlok.xyz
            </a>
            <button
              type="button"
              onClick={() => {
                setRedirectingToBrowser(false);
                setShowCompanyHome(
                  typeof window !== "undefined" &&
                    !isBrowserSubdomain(window.location.hostname)
                );
                syncSearchUrl("", "All", "push");
              }}
              className="w-full sm:w-auto h-10 px-4 rounded-xl border border-[var(--ng-line)] hover:border-[var(--ng-brand)]/45 text-[13.5px] font-semibold text-[var(--ng-ink-strong)] cursor-pointer transition-colors"
            >
              Stay on SearLok
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (showAuthPage) {
    return (
      <AuthPage
        onBack={() => {
          setAuthError(null);
          setAuthNotice(null);
          setShowAuthPage(false);
          if (notFoundPath) {
            setNotFoundPath(null);
            syncSearchUrl("", "All", "push");
          }
        }}
        signedInUser={signedInUser}
        signedInEmail={signedInEmail}
        signedInPhoto={signedInPhoto}
        emailVerified={firebaseUser?.emailVerified ?? true}
        authLoading={authLoading}
        authError={authError}
        authNotice={authNotice}
        onClearAuthFeedback={() => {
          setAuthError(null);
          setAuthNotice(null);
        }}
        onGoogleSignIn={handleGoogleSignIn}
        onEmailSignIn={handleEmailSignIn}
        onEmailSignUp={handleEmailSignUp}
        onResetPassword={handleResetPassword}
        onResendVerification={handleResendVerification}
        onRefreshVerification={handleRefreshVerification}
        onSignOut={handleSignOut}
        onQuickJump={(target) => {
          setNotFoundPath(null);
          setShowCompanyHome(false);
          syncSearchUrl("", "All", "push");
          if (target === "search") {
            setSpace("search");
            return;
          }
          handleOpenTool(target);
        }}
      />
    );
  }

  if (showDeveloperPage) {
    const leaveDev = (nextSpace: SpaceMode = "search") => {
      setShowDeveloperPage(false);
      setNotFoundPath(null);
      setSearchQuery("");
      setSearchTab("All");
      setSpace(nextSpace);
      setShowCompanyHome(
        nextSpace === "search" &&
          typeof window !== "undefined" &&
          !isBrowserSubdomain(window.location.hostname)
      );
      syncSearchUrl("", "All", "push");
    };

    return (
      <DeveloperPage
        darkMode={darkMode}
        onToggleDark={handleToggleDark}
        onGoHome={() => leaveDev("search")}
        onGoDiscover={() => leaveDev("discover")}
        onOpenAuth={() => {
          setAuthError(null);
          setAuthNotice(null);
          setShowDeveloperPage(false);
          setNotFoundPath(null);
          syncSearchUrl("", "All", "push");
          setShowAuthPage(true);
        }}
        onTrySearch={(q) => handleSearchSubmit(q)}
      />
    );
  }

  if (notFoundPath) {
    const returnToMainPortal = (nextSpace: SpaceMode = "search") => {
      setNotFoundPath(null);
      setSearchQuery("");
      setSearchTab("All");
      setSpace(nextSpace);
      setShowCompanyHome(
        nextSpace === "search" &&
          typeof window !== "undefined" &&
          !isBrowserSubdomain(window.location.hostname)
      );
      syncSearchUrl("", "All", "push");
    };

    return (
      <NotFoundPage
        requestedPath={notFoundPath}
        darkMode={darkMode}
        onToggleDark={handleToggleDark}
        onGoHome={() => returnToMainPortal("search")}
        onGoDiscover={() => returnToMainPortal("discover")}
        onSearchSubmit={(q) => handleSearchSubmit(q)}
        onOpenAuth={() => {
          setAuthError(null);
          setAuthNotice(null);
          setNotFoundPath(null);
          syncSearchUrl("", "All", "push");
          setShowAuthPage(true);
        }}
        onOpenBhotu={() => {
          returnToMainPortal("search");
          setBhotuState({ open: true });
        }}
        onOpenTool={(tool) => {
          returnToMainPortal("discover");
          handleOpenTool(tool);
        }}
      />
    );
  }

  if (showCompanyHome && !searchQuery.trim() && space === "search") {
    return (
      <CompanyHomePage
        lang={lang}
        onToggleLang={() => setLang((l) => (l === "en" ? "ne" : "en"))}
        onOpenDevelopers={handleOpenDevelopers}
      />
    );
  }

  return (
    <div
      className={`min-h-dvh flex flex-col pt-[56px] pb-5 bg-[var(--ng-canvas)] text-[var(--ng-ink)] transition-colors duration-200 ${
        themeRolling ? "ng-theme-rolling" : ""
      }`}
    >
      <Header
        space={space}
        hasActiveSearch={Boolean(searchQuery)}
        onChangeSpace={(next) => {
          setSpace(next);
          if (next !== "search") {
            handleClearSearch();
          }
        }}
        lang={lang}
        onToggleLang={() => setLang((l) => (l === "en" ? "ne" : "en"))}
        darkMode={darkMode}
        onToggleDark={handleToggleDark}
        onOpenMenu={() => setActiveModal({ type: "menu" })}
        onOpenAuth={() => {
          setAuthError(null);
          setAuthNotice(null);
          setShowAuthPage(true);
        }}
        onOpenBhotu={(prompt) => setBhotuState({ open: true, prompt })}
        searchQuery={searchQuery}
        onSearchSubmit={(q) => handleSearchSubmit(q)}
        onClearSearch={handleClearSearch}
        signedInUser={signedInUser}
        signedInPhoto={signedInPhoto}
        nepalTrends={nepalTrends}
        globalTrends={globalTrends}
        recentSearches={recentSearches}
        dismissedTrends={dismissedTrends}
        onRemoveRecent={handleRemoveRecent}
        onClearRecent={handleClearRecent}
        onDismissTrend={handleDismissTrend}
        onRestoreTrends={handleRestoreTrends}
        highInfoMode={highInfoMode}
        onToggleHighInfo={handleToggleHighInfo}
      />

      {space === "search" && (
        <SearchHome
          lang={lang}
          activeQuery={searchQuery}
          activeTab={searchTab}
          onTabChange={handleSearchTabChange}
          onSearchSubmit={handleSearchSubmit}
          onClearSearch={handleClearSearch}
          onGoDiscover={() => {
            setSpace("discover");
            handleClearSearch();
          }}
          onOpenBhotu={(prompt) => setBhotuState({ open: true, prompt })}
          onOpenTool={handleOpenTool}
          selectedCity={selectedCity}
          nepseData={nepseData}
          nepseLoading={nepseLoading}
          onRefreshNepse={() => refreshLiveNepse(true)}
          recentSearches={recentSearches}
          onClearRecent={handleClearRecent}
          onRemoveRecent={handleRemoveRecent}
          nepalTrends={nepalTrends}
          globalTrends={globalTrends}
          trendsUpdatedAt={trendsUpdatedAt}
          trendsLoading={trendsLoading}
          onRefreshTrends={() => fetchLiveTrending(true)}
          dismissedTrends={dismissedTrends}
          onDismissTrend={handleDismissTrend}
          onRestoreTrends={handleRestoreTrends}
          sidebarOpen={sidebarOpen}
          onCloseSidebar={() => setSidebarOpen(false)}
          onOpenSidebar={() => setSidebarOpen(true)}
          trendsOpen={trendsOpen}
          onCloseTrends={() => setTrendsOpen(false)}
          onOpenTrends={() => setTrendsOpen(true)}
          infoCardOpen={infoCardOpen}
          onCloseInfoCard={() => setInfoCardOpen(false)}
          onOpenInfoCard={() => setInfoCardOpen(true)}
          highInfoMode={highInfoMode}
          onToggleHighInfo={handleToggleHighInfo}
        />
      )}

      {space === "discover" && (
        <DiscoverPortal
          lang={lang}
          selectedCity={selectedCity}
          nepseData={nepseData}
          nepseLoading={nepseLoading}
          onRefreshNepse={() => refreshLiveNepse(true)}
          visibleSections={visibleSections}
          sidebarOpen={sidebarOpen}
          onCloseSidebar={() => setSidebarOpen(false)}
          onOpenSidebar={() => setSidebarOpen(true)}
          onOpenCustomize={() => setActiveModal({ type: "customize" })}
          onOpenWeatherPicker={() => setActiveModal({ type: "weather" })}
          onOpenBhotu={(prompt) => setBhotuState({ open: true, prompt })}
          onOpenTool={handleOpenTool}
          onSelectStory={(story: SurgingStory) =>
            setActiveModal({ type: "story", story })
          }
          onSwitchSpace={(next) => setSpace(next)}
        />
      )}

      <div
        className={
          !sidebarOpen
            ? ""
            : space === "discover"
            ? "xl:pl-[72px]"
            : "lg:pl-[84px]"
        }
      >
        <NepalBottomTemples />
        <Footer
          lang={lang}
          onOpenInfoPage={(title) => setActiveModal({ type: "info", title })}
          onOpenDevelopers={handleOpenDevelopers}
          onOpenBrowser={handleOpenBrowser}
        />
      </div>

      {/* Mobile Bottom Transparent Glass Nav Bar with Optical Magnifying Lens */}
      <LayoutGroup id="mobile-glass-lens">
        <nav
          aria-label="Mobile spaces"
          className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-30 inline-flex items-center gap-1 p-1 rounded-full bg-[var(--ng-card)]/50 backdrop-blur-md border border-[var(--ng-line)]/80 shadow-lg"
        >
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
                  if (space !== id) setMobLensTick((n) => n + 1);
                  setSpace(id);
                }}
                className={`relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer transition-transform duration-200 hover:scale-[1.06] active:scale-[0.97] ${
                  active
                    ? "text-[var(--ng-brand)]"
                    : "text-[var(--ng-sub)] hover:bg-white/30 dark:hover:bg-white/10"
                }`}
              >
                {active && (
                  <motion.span
                    key={`mob-lens-${id}-${mobLensTick}`}
                    layoutId="mobile-magnifier-lens"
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
          <button
            type="button"
            onClick={() => {
              setMobLangTick((n) => n + 1);
              setLang((l) => (l === "en" ? "ne" : "en"));
            }}
            aria-label={lang === "en" ? "Translate to Nepali" : "Switch to English"}
            title={lang === "en" ? "नेपालीमा अनुवाद गर्नुहोस्" : "Switch to English"}
            className={`relative w-8 h-8 rounded-full grid place-items-center cursor-pointer transition-transform duration-200 hover:scale-[1.09] active:scale-[0.96] ${
              lang === "ne"
                ? "text-[var(--ng-brand)]"
                : "text-[var(--ng-sub)] hover:bg-white/30 dark:hover:bg-white/10"
            }`}
          >
            {(lang === "ne" || mobLangTick > 0) && (
              <motion.span
                key={`mob-lang-lens-${mobLangTick}`}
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
              className={`relative z-10 w-3.5 h-3.5 transition-transform duration-300 ${
                lang === "ne" ? "scale-[1.14]" : "scale-100"
              }`}
            />
          </button>
        </nav>
      </LayoutGroup>

      <BhotuModal
        open={bhotuState.open}
        initialPrompt={bhotuState.prompt}
        lang={lang}
        onClose={() => setBhotuState({ open: false })}
      />

      <UtilityModals
        modal={activeModal}
        onClose={() => setActiveModal(null)}
        citiesWeather={citiesWeather}
        selectedCity={selectedCity}
        onSelectCity={setSelectedCity}
        nepseData={nepseData}
        nepseLoading={nepseLoading}
        onRefreshNepse={() => refreshLiveNepse(true)}
        visibleSections={visibleSections}
        onToggleSection={handleToggleSection}
        onResetSections={handleResetSections}
        signedInUser={signedInUser}
        signedInEmail={signedInEmail}
        signedInPhoto={signedInPhoto}
        authLoading={authLoading}
        authError={authError}
        onGoogleSignIn={handleGoogleSignIn}
        onSignOut={handleSignOut}
        onOpenTool={handleOpenTool}
        onOpenBhotu={(prompt) => setBhotuState({ open: true, prompt })}
      />
      <NepalFixedBottomRibbon active={Boolean(searchQuery)} />
    </div>
  );
}
