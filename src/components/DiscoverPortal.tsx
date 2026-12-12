import React, { useState, useEffect } from "react";
import {
  Home,
  Newspaper,
  Calendar,
  TrendingUp,
  CloudSun,
  SquarePlay,
  Clapperboard,
  Sparkles,
  ChevronRight,
  ChevronDown,
  Gem,
  Trophy,
  Radio,
  Fuel,
  Search,
  SlidersHorizontal,
  Pause,
  Play,
  Star,
  PartyPopper,
  MapPin,
  ArrowUpRight,
  CloudFog,
  Sun,
  Moon,
  Cloud,
  X,
  PanelLeftOpen,
  RefreshCw,
} from "lucide-react";
import {
  COPY,
  LangCode,
  CityWeather,
  QUICK_RATES,
  EXPLORE_CARDS,
  NepseData,
  SURGING_NEWS,
  SERVICES_GRID,
  HOROSCOPE_SIGNS,
  RADIO_STATIONS,
  SurgingStory,
  SkyPeriod,
} from "../data/niguroData";
import { SEARLOK_LOGO_SRC, PUNTE_LOGO_SRC, PUNTE_AI_LOGO_SRC } from "./NiguroLogo";
import { NepalTopMountains } from "./NepalHeritageArt";
import {
  useLiveNepalCalendar,
  buildBsMonthCalendar,
  getUpcomingNepaliEvents,
  toDevanagariDigits,
} from "../utils/nepaliCalendar";

interface DiscoverPortalProps {
  lang: LangCode;
  selectedCity: CityWeather;
  nepseData: NepseData;
  nepseLoading?: boolean;
  onRefreshNepse?: () => void;
  visibleSections: Record<string, boolean>;
  sidebarOpen: boolean;
  onCloseSidebar: () => void;
  onOpenSidebar: () => void;
  onOpenCustomize: () => void;
  onOpenWeatherPicker: () => void;
  onOpenBhotu: (prompt?: string) => void;
  onOpenTool: (tool: string) => void;
  onSelectStory: (story: SurgingStory) => void;
  onSwitchSpace: (space: "search" | "discover") => void;
}

const PUNTE_LINES = [
  "Namaste! I'm PUNTE (पुन्टे).",
  "Search anything — in Nepali too!",
  "Ask me about today's prices.",
  "Every festival is on the calendar.",
];

export const DiscoverPortal: React.FC<DiscoverPortalProps> = ({
  lang,
  selectedCity,
  nepseData,
  nepseLoading = false,
  onRefreshNepse,
  visibleSections,
  sidebarOpen,
  onCloseSidebar,
  onOpenSidebar,
  onOpenCustomize,
  onOpenWeatherPicker,
  onOpenBhotu,
  onOpenTool,
  onSelectStory,
  onSwitchSpace,
}) => {
  const t = COPY[lang];
  const cal = useLiveNepalCalendar();
  const monthGrid = buildBsMonthCalendar(cal.bs.year, cal.bs.month, cal.bs);
  const upcomingEvents = getUpcomingNepaliEvents(new Date(), 3);

  const defaultSky: SkyPeriod =
    cal.hour24 >= 5 && cal.hour24 < 11
      ? "morning"
      : cal.hour24 >= 11 && cal.hour24 < 16
      ? "day"
      : cal.hour24 >= 16 && cal.hour24 < 19
      ? "evening"
      : "night";

  const [skyPeriod, setSkyPeriod] = useState<SkyPeriod>(defaultSky);
  const [bhotuIdx, setBhotuIdx] = useState(0);
  const [bhotuHop, setBhotuHop] = useState(false);
  const [nepseTab, setNepseTab] = useState<"gainers" | "losers">("gainers");
  const [horoSign, setHoroSign] = useState(HOROSCOPE_SIGNS[0].sign);
  const [playingStation, setPlayingStation] = useState<string | null>(null);
  const [servicesOpen, setServicesOpen] = useState(true);

  useEffect(() => {
    const id = window.setInterval(() => {
      setBhotuIdx((i) => (i + 1) % PUNTE_LINES.length);
    }, 9000);
    return () => window.clearInterval(id);
  }, []);

  const handleBhotuClick = () => {
    setBhotuIdx((i) => (i + 1) % PUNTE_LINES.length);
    setBhotuHop(false);
    window.requestAnimationFrame(() => setBhotuHop(true));
    window.setTimeout(() => setBhotuHop(false), 750);
  };

  const skyClass =
    skyPeriod === "morning"
      ? "ng-sky-morning"
      : skyPeriod === "day"
      ? "ng-sky-day"
      : skyPeriod === "night"
      ? "ng-sky-night"
      : "ng-sky-evening";

  const greetingText =
    skyPeriod === "morning"
      ? t.goodMorning
      : skyPeriod === "day"
      ? t.goodDay
      : skyPeriod === "night"
      ? t.goodNight
      : t.goodEvening;

  const currentHoro =
    HOROSCOPE_SIGNS.find((h) => h.sign === horoSign) || HOROSCOPE_SIGNS[0];

  const WeatherIcon =
    selectedCity.wxType === "clear"
      ? Sun
      : selectedCity.wxType === "cloud"
      ? Cloud
      : CloudFog;

  return (
    <div className="relative flex overflow-x-clip">
      <NepalTopMountains subtle />

      {/* Desktop Left Icon Rail (Closeable) */}
      {sidebarOpen ? (
        <aside
          aria-label="Quick navigation"
          className="hidden xl:flex fixed left-0 top-[56px] bottom-0 w-[72px] bg-[#fff4f5] dark:bg-[var(--ng-card)] border-r border-[#f8dce0] dark:border-[var(--ng-line)] flex-col items-center pt-2 gap-1 z-20 overflow-y-auto overflow-x-hidden"
        >
          <button
            type="button"
            onClick={onCloseSidebar}
            title="Close sidebar"
            aria-label="Close sidebar"
            className="self-end mr-1.5 w-6 h-6 rounded-full hover:bg-white dark:hover:bg-[var(--ng-fill)] text-[var(--ng-sub)] hover:text-[var(--ng-brand)] grid place-items-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>

          {[
            { label: "Home", Icon: Home, active: true, action: () => {} },
            { label: "Search", Icon: Search, action: () => onSwitchSpace("search") },
            { label: "News", Icon: Newspaper, action: () => onSelectStory(SURGING_NEWS[0]) },
            { label: "Patro", Icon: Calendar, action: () => onOpenTool("patro") },
            { label: "NEPSE", Icon: TrendingUp, action: () => onOpenTool("nepse") },
            { label: "Weather", Icon: CloudSun, action: onOpenWeatherPicker },
            { label: "Videos", Icon: SquarePlay, action: () => onOpenTool("cinema") },
          ].map(({ label, Icon, active, action }) => (
            <button
              key={label}
              type="button"
              onClick={action}
              title={label}
              className={`w-14 py-2 rounded-2xl flex flex-col items-center gap-1 transition-colors cursor-pointer shrink-0 ${
                active
                  ? "bg-[#ffdadd] dark:bg-[var(--ng-brand)]/20 text-[#e10a17] dark:text-[#ff5964]"
                  : "text-[#374151] dark:text-[var(--ng-sub)] hover:bg-white/80 dark:hover:bg-[var(--ng-fill)] hover:text-[#111827] dark:hover:text-[var(--ng-ink-strong)]"
              }`}
            >
              <Icon className="w-[18px] h-[18px]" />
              <span className="text-[10.5px] font-semibold leading-none">{label}</span>
            </button>
          ))}

          <div className="w-8 h-px bg-[#f3ccd1] dark:bg-[var(--ng-line)] my-1 shrink-0" />

          <button
            type="button"
            onClick={() => onOpenBhotu()}
            title="PUNTE (पुन्टे)"
            className="w-14 py-2 rounded-2xl flex flex-col items-center gap-1 text-[var(--ng-brand)] bg-white/80 dark:bg-[var(--ng-brand)]/10 hover:bg-white dark:hover:bg-[var(--ng-brand)]/15 transition-colors cursor-pointer shrink-0 shadow-2xs"
          >
            <img
              src={PUNTE_AI_LOGO_SRC}
              alt="PUNTE (पुन्टे)"
              loading="eager"
              decoding="sync"
              referrerPolicy="no-referrer"
              className="w-6 h-6 rounded-full object-contain p-0.5 bg-white"
            />
            <span className="text-[10.5px] font-bold leading-none">Punte</span>
          </button>

          <div className="mt-auto w-full pt-2 pointer-events-none select-none">
            <img
              src="/assets/fast/sidebar-temple.webp"
              alt="Nepalese temple"
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className="w-full h-auto block object-contain opacity-95 dark:opacity-80"
            />
          </div>
        </aside>
      ) : (
        <button
          type="button"
          onClick={onOpenSidebar}
          title="Open sidebar"
          aria-label="Open sidebar"
          className="hidden xl:inline-flex fixed left-3 top-[72px] z-20 items-center gap-1.5 px-3 py-2 rounded-full bg-[var(--ng-card)] border border-[var(--ng-line)] shadow-md text-xs font-bold text-[var(--ng-ink-strong)] hover:text-[var(--ng-brand)] cursor-pointer transition-colors"
        >
          <PanelLeftOpen className="w-4 h-4 text-[var(--ng-brand)]" />
          <span>Sidebar</span>
        </button>
      )}

      {/* Main 3-Column Portal Container */}
      <div className={`relative z-10 flex-1 ${sidebarOpen ? "xl:pl-[72px]" : ""}`}>
        <div className="max-w-[1320px] mx-auto px-3 sm:px-5 pt-6 pb-10 grid grid-cols-1 lg:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[230px_minmax(0,1fr)_310px] gap-5 items-start">
          {/* Left Panel */}
          <aside className="hidden lg:block sticky top-[76px]">
            <nav
              aria-label="All services"
              className="rounded-[12px] bg-[var(--ng-card)] p-2.5 space-y-2"
            >
              <div>
                <button
                  type="button"
                  onClick={() => setServicesOpen((v) => !v)}
                  className="w-full px-2.5 py-2 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[var(--ng-sub)] hover:text-[var(--ng-ink-strong)] cursor-pointer"
                >
                  <span>Services</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      servicesOpen ? "rotate-0" : "-rotate-90"
                    }`}
                  />
                </button>
                {servicesOpen && (
                  <div className="space-y-0.5 mt-0.5">
                    {[
                      { name: "News", Icon: Newspaper, tool: "news" },
                      { name: "NEPSE", Icon: TrendingUp, tool: "nepse" },
                      { name: "Gold & Silver", Icon: Gem, tool: "rates" },
                      { name: "Cricket", Icon: Trophy, tool: "cricket" },
                      { name: "Football", Icon: Trophy, tool: "football" },
                      { name: "Radio", Icon: Radio, tool: "radio" },
                    ].map(({ name, Icon, tool }) => (
                      <button
                        key={name}
                        type="button"
                        onClick={() =>
                          tool === "news"
                            ? onSelectStory(SURGING_NEWS[0])
                            : onOpenTool(tool)
                        }
                        className="w-full px-2.5 py-2 rounded-lg flex items-center gap-3 text-[14px] font-medium text-[var(--ng-ink)] hover:bg-[var(--ng-fill)] transition-colors cursor-pointer"
                      >
                        <span className="w-7 h-7 rounded-lg bg-[var(--ng-tile)] text-[var(--ng-brand)] grid place-items-center shrink-0">
                          <Icon className="w-4 h-4" />
                        </span>
                        <span>{name}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </nav>
          </aside>

          {/* Center Main Column */}
          <main className="space-y-4 min-w-0">
            {/* 1. TODAY & CALENDAR HERO CARD */}
            {visibleSections.today !== false && (
              <section
                aria-labelledby="ng-today-title"
                className="rounded-[12px] bg-[var(--ng-card)] overflow-hidden"
              >
                <div
                  className={`relative px-5 pt-5 pb-10 text-white overflow-hidden transition-all duration-500 ${skyClass}`}
                >
                  <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
                    {(skyPeriod === "night" || skyPeriod === "evening") && (
                      <>
                        <span className="ng-star-twinkle absolute left-[8%] top-[18%] w-1 h-1 rounded-full bg-white/80" />
                        <span className="ng-star-twinkle absolute left-[24%] top-[28%] w-1 h-1 rounded-full bg-white/70" style={{ animationDelay: "-1.2s" }} />
                        <span className="ng-star-twinkle absolute left-[46%] top-[15%] w-1.5 h-1.5 rounded-full bg-white/85" style={{ animationDelay: "-0.7s" }} />
                        <span className="ng-star-twinkle absolute left-[68%] top-[22%] w-1 h-1 rounded-full bg-white/75" style={{ animationDelay: "-2.1s" }} />
                        <span className="ng-star-twinkle absolute left-[84%] top-[14%] w-1 h-1 rounded-full bg-white/80" style={{ animationDelay: "-1.6s" }} />
                      </>
                    )}

                    <div className="ng-cloud-drift-1 absolute top-6 left-0 w-24 h-7 rounded-full bg-white/15 blur-[1px]" />
                    <div className="ng-cloud-drift-2 absolute top-14 left-0 w-32 h-8 rounded-full bg-white/10 blur-[1px]" />

                    <div
                      className={`absolute right-8 top-5 w-12 h-12 rounded-full ${
                        skyPeriod === "night"
                          ? "bg-amber-100/90 shadow-[0_0_24px_rgba(255,250,210,0.45)]"
                          : skyPeriod === "evening"
                          ? "bg-gradient-to-b from-amber-200 to-rose-400/90 shadow-[0_0_32px_rgba(244,63,94,0.55)]"
                          : "bg-amber-300 shadow-[0_0_36px_rgba(252,211,77,0.75)]"
                      }`}
                    />

                    <svg
                      viewBox="0 0 800 90"
                      preserveAspectRatio="none"
                      className="absolute bottom-0 left-0 right-0 w-full h-14 opacity-30"
                    >
                      <path
                        d="M0 70 L90 36 L170 58 L260 20 L350 52 L450 28 L550 56 L660 26 L750 48 L800 38 L800 90 L0 90 Z"
                        fill="#18080b"
                      />
                    </svg>
                  </div>

                  <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2.5 mb-1">
                        <p className="text-xs font-semibold uppercase tracking-wider text-white/85">
                          {greetingText}
                        </p>
                        <div className="inline-flex items-center gap-0.5 rounded-full bg-black/20 backdrop-blur-xs p-0.5">
                          {(
                            [
                              { id: "morning", Icon: Sun, label: "Morning" },
                              { id: "evening", Icon: CloudSun, label: "Evening" },
                              { id: "night", Icon: Moon, label: "Night" },
                            ] as const
                          ).map(({ id, Icon, label }) => (
                            <button
                              key={id}
                              type="button"
                              onClick={() => setSkyPeriod(id)}
                              title={`Preview ${label} sky`}
                              aria-label={`Preview ${label} sky`}
                              className={`w-5 h-5 rounded-full grid place-items-center transition-colors cursor-pointer ${
                                skyPeriod === id
                                  ? "bg-white text-slate-900"
                                  : "text-white/75 hover:text-white"
                              }`}
                            >
                              <Icon className="w-3 h-3" />
                            </button>
                          ))}
                        </div>
                      </div>

                      <p className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
                        {lang === "ne" ? cal.bsShortNe : cal.bsShort}{" "}
                        <small className="text-sm sm:text-base font-medium text-white/80 ml-1">
                          {lang === "ne"
                            ? `${cal.weekdayNe}, ${toDevanagariDigits(cal.bs.year)}`
                            : `${cal.weekdayRoman}, ${cal.bs.year}`}
                        </small>
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={onOpenWeatherPicker}
                          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-md text-xs font-bold text-white transition-colors cursor-pointer"
                        >
                          <WeatherIcon className="w-4 h-4" />
                          <span className="tabular-nums">{selectedCity.temp}°C</span>
                          <span>{selectedCity.city}</span>
                          <ChevronDown className="w-3.5 h-3.5 opacity-80" />
                        </button>
                        <span className="px-3 py-1.5 rounded-full bg-black/20 backdrop-blur-md text-xs text-white/90 tabular-nums">
                          Feels {selectedCity.feelsLike}° · {selectedCity.humidity}% humidity
                        </span>
                        <span className="px-3 py-1.5 rounded-full bg-black/20 backdrop-blur-md text-xs text-white/90 tabular-nums">
                          Sunset {selectedCity.sunset}
                        </span>
                      </div>
                    </div>

                    <div className="hidden sm:flex items-center gap-3 self-end">
                      <div className="text-right text-xs text-white/85 space-y-0.5 tabular-nums">
                        <p className="font-semibold">{selectedCity.conditionNote}</p>
                        <p>
                          Sunrise {selectedCity.sunrise} · Sunset {selectedCity.sunset}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenBhotu()}
                        title="Ask PUNTE (पुन्टे) AI"
                        aria-label="Ask PUNTE AI"
                        className="w-14 h-14 rounded-full overflow-hidden ring-2 ring-white/40 shadow-md bg-white p-1.5 hover:scale-105 transition-transform cursor-pointer shrink-0"
                      >
                        <img
                          src={PUNTE_AI_LOGO_SRC}
                          alt="PUNTE AI"
                          loading="eager"
                          decoding="sync"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-contain"
                        />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Today Details, Special Today & Live Monthly Calendar */}
                <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-[220px_1fr] gap-5 items-center border-b border-[var(--ng-line)]">
                  <div>
                    <h2
                      id="ng-today-title"
                      className="text-2xl font-extrabold text-[var(--ng-ink-strong)] leading-tight"
                    >
                      {lang === "ne" ? cal.bsShortNe : cal.bsShort}
                    </h2>
                    <p className="text-sm font-semibold text-[var(--ng-ink)] mt-0.5">
                      {lang === "ne"
                        ? `${cal.weekdayNe}, ${toDevanagariDigits(cal.bs.year)}`
                        : `${cal.weekdayEn}, ${cal.bs.year}`}
                    </p>
                    <p className="text-xs text-[var(--ng-sub)] mt-0.5">
                      {lang === "ne" ? cal.adFormattedNe : cal.adFormatted}
                    </p>
                    <p className="text-xs text-[var(--ng-ink)] mt-2 font-medium">
                      {lang === "ne" ? cal.tithiLineNe : cal.tithiLineEn}
                    </p>
                    <p className="text-xs text-[var(--ng-sub)]">
                      Nepal Sambat {cal.nepalSambat}
                    </p>
                    <p className="mt-2.5 text-sm font-bold text-[var(--ng-brand)] tabular-nums">
                      {cal.clock12}{" "}
                      <span className="text-[11px] font-medium text-[var(--ng-faint)]">NPT</span>
                    </p>

                    <button
                      type="button"
                      onClick={() =>
                        onOpenBhotu(
                          `Tell me about today's special event: ${cal.specialToday.title} (${cal.bsFull})`
                        )
                      }
                      className="mt-3 w-full text-left rounded-xl bg-[var(--ng-brand)]/8 hover:bg-[var(--ng-brand)]/14 border border-[var(--ng-brand)]/25 p-2.5 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--ng-brand)]">
                          <img
                            src={PUNTE_AI_LOGO_SRC}
                            alt="SearLok AI"
                            loading="eager"
                            decoding="sync"
                            className="w-4 h-4 rounded-full object-contain bg-white p-[1px] shrink-0"
                          />
                          <span>{lang === "ne" ? "आजको विशेष" : "Special Today"}</span>
                        </div>
                        <span className="text-[10px] font-bold text-[var(--ng-brand)]">Ask AI →</span>
                      </div>
                      <p className="text-xs font-extrabold text-[var(--ng-ink-strong)] mt-1">
                        {lang === "ne" ? cal.specialToday.titleNe : cal.specialToday.title}
                      </p>
                      <p className="text-[11px] text-[var(--ng-sub)] mt-0.5 leading-snug">
                        {lang === "ne"
                          ? cal.specialToday.descriptionNe
                          : cal.specialToday.description}
                      </p>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenTool("patro")}
                    aria-label="Open full Nepali Calendar"
                    className="w-full text-left rounded-xl bg-[var(--ng-fill)]/70 hover:bg-[var(--ng-fill)] p-3 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between mb-2 px-1">
                      <span className="text-xs font-extrabold text-[var(--ng-ink-strong)]">
                        {lang === "ne"
                          ? `${monthGrid.monthNameNe} ${toDevanagariDigits(cal.bs.year)}`
                          : `${monthGrid.monthName} ${cal.bs.year} BS`}
                      </span>
                      <span className="text-[11px] font-semibold text-[var(--ng-brand)]">
                        Full Patro &amp; Converter →
                      </span>
                    </div>
                    <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-[var(--ng-sub)] mb-1.5">
                      <span>Sun</span>
                      <span>Mon</span>
                      <span>Tue</span>
                      <span>Wed</span>
                      <span>Thu</span>
                      <span>Fri</span>
                      <span className="text-[var(--ng-brand)]">Sat</span>
                    </div>
                    <div className="grid grid-cols-7 gap-1 text-center text-xs tabular-nums">
                      {Array.from({ length: monthGrid.startOffset }).map((_, i) => (
                        <span key={`empty-${i}`} />
                      ))}
                      {monthGrid.days.map((d) => (
                        <span
                          key={d.day}
                          className={`py-1 rounded-md font-semibold relative ${
                            d.isToday
                              ? "bg-[var(--ng-brand)] text-white font-extrabold shadow-xs"
                              : d.isHoliday
                              ? "text-[var(--ng-brand)]"
                              : "text-[var(--ng-ink)]"
                          }`}
                        >
                          {d.day}
                          {d.hasEventBadge && !d.isToday && (
                            <span
                              className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[var(--ng-brand)]"
                              aria-hidden="true"
                            />
                          )}
                        </span>
                      ))}
                    </div>
                  </button>
                </div>

                {/* Upcoming Days */}
                <div className="p-4 sm:p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-bold text-[var(--ng-ink-strong)]">
                      {t.upcomingDays}
                    </h3>
                    <button
                      type="button"
                      onClick={() => onOpenTool("patro")}
                      className="inline-flex items-center gap-0.5 text-xs font-semibold text-[var(--ng-brand)] hover:underline cursor-pointer"
                    >
                      <span>{t.seeAll}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {upcomingEvents.map((ev) => (
                      <button
                        key={`${ev.day}-${ev.month}`}
                        type="button"
                        onClick={() => onOpenTool("patro")}
                        className={`text-left rounded-xl p-3 border transition-colors cursor-pointer ${
                          ev.isHoliday
                            ? "bg-[var(--ng-brand)]/6 border-[var(--ng-brand)]/25 hover:bg-[var(--ng-brand)]/12"
                            : "bg-[var(--ng-fill)]/70 border-transparent hover:bg-[var(--ng-fill)]"
                        }`}
                      >
                        <span className="block text-[11px] font-semibold text-[var(--ng-sub)]">
                          {lang === "ne" ? ev.whenNe : ev.when}
                        </span>
                        <span className="block text-base font-extrabold text-[var(--ng-ink-strong)] mt-0.5 tabular-nums">
                          {ev.day}{" "}
                          <small className="text-xs font-semibold text-[var(--ng-sub)]">
                            {lang === "ne" ? ev.monthNe : ev.month}
                          </small>
                        </span>
                        <span
                          className={`block text-xs font-bold mt-1 truncate ${
                            ev.isHoliday
                              ? "text-[var(--ng-brand)]"
                              : "text-[var(--ng-ink)]"
                          }`}
                        >
                          {lang === "ne" ? ev.titleNe : ev.title}
                        </span>
                        <span className="block text-[11px] text-[var(--ng-faint)] mt-0.5">
                          {lang === "ne" ? ev.weekdayNe : ev.weekday} · {ev.adLabel}
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="mt-3.5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenTool("patro")}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[var(--ng-fill)] hover:bg-[var(--ng-fill-2)] text-xs font-bold text-[var(--ng-ink-strong)] transition-colors cursor-pointer"
                    >
                      <PartyPopper className="w-3.5 h-3.5 text-[var(--ng-brand)]" />
                      <span>{t.holidays}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenTool("patro")}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[var(--ng-fill)] hover:bg-[var(--ng-fill-2)] text-xs font-bold text-[var(--ng-ink-strong)] transition-colors cursor-pointer"
                    >
                      <Star className="w-3.5 h-3.5 text-amber-500" />
                      <span>{t.auspiciousTimes}</span>
                    </button>
                  </div>
                </div>
              </section>
            )}

            {/* 2. QUICK RATES 5-TILE STRIP */}
            <div
              role="list"
              aria-label="Quick market and fuel rates"
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5"
            >
              {QUICK_RATES.map((tile) => {
                const isNepseTile = tile.id === "nepse";
                const tileValue = isNepseTile ? nepseData.index : tile.value;
                const tileSub = isNepseTile
                  ? `${nepseData.isUp ? "▲" : "▼"} ${nepseData.change}`
                  : lang === "ne"
                  ? tile.subNe
                  : tile.sub;
                const tileUp = isNepseTile ? nepseData.isUp : tile.isUp;
                const tileDown = isNepseTile && !nepseData.isUp;

                return (
                  <button
                    key={tile.id}
                    type="button"
                    role="listitem"
                    onClick={() => onOpenTool(tile.targetTool)}
                    className="rounded-[12px] bg-[var(--ng-card)] p-3.5 text-left hover:ring-1 hover:ring-[var(--ng-brand)]/40 transition-all cursor-pointer"
                  >
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-[var(--ng-sub)]">
                      {tile.id === "nepse" ? (
                        <TrendingUp className="w-3.5 h-3.5 text-[var(--ng-brand)]" />
                      ) : tile.id === "gold" ? (
                        <Gem className="w-3.5 h-3.5 text-amber-500" />
                      ) : (
                        <Fuel className="w-3.5 h-3.5 text-[var(--ng-brand)]" />
                      )}
                      <span>{lang === "ne" ? tile.labelNe : tile.label}</span>
                    </span>
                    <b className="block text-base font-extrabold text-[var(--ng-ink-strong)] mt-1 tabular-nums">
                      {tileValue}
                    </b>
                    <span
                      className={`block text-[11px] font-semibold mt-0.5 tabular-nums ${
                        tileUp
                          ? "text-[var(--ng-up)]"
                          : tileDown
                          ? "text-[var(--ng-red)]"
                          : "text-[var(--ng-faint)]"
                      }`}
                    >
                      {tileSub}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* 3. INTRODUCTION CARD ("Made in Nepal" + Peeking Bhotu + Explore SearLok) */}
            {visibleSections.intro !== false && (
              <section
                aria-labelledby="ng-intro-title"
                className="rounded-[12px] bg-[var(--ng-card)] overflow-hidden"
              >
                <div className="relative isolate grid grid-cols-[minmax(0,1fr)_124px] sm:grid-cols-[minmax(0,1fr)_170px] gap-3 px-4 sm:px-6 pt-5 pb-4 bg-[#e10a17]/[0.07]">
                  <svg
                    viewBox="0 0 400 120"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 -z-10 w-full h-[54%] pointer-events-none"
                  >
                    <path
                      d="M0 70L40 44L64 58L104 26L132 50L160 38L196 62L228 30L262 56L292 44L330 66L364 46L400 60V120H0Z"
                      fill="hsl(357 90% 45% / 0.08)"
                    />
                    <path
                      d="M96 33L104 26L112 33L108 32L104 35L100 32Z M220 37L228 30L236 37L232 36L228 39L224 36Z"
                      className="fill-white/75 dark:fill-white/15"
                    />
                    <path
                      d="M0 92C60 76 120 76 190 88C260 100 320 82 400 86V120H0Z"
                      fill="hsl(357 90% 45% / 0.11)"
                    />
                  </svg>

                  <div className="self-center">
                    <span className="inline-flex items-center gap-1.5 h-6 px-2.5 rounded-full bg-[var(--ng-card)] text-[var(--ng-ink-strong)] text-xs font-bold">
                      <img
                        src={SEARLOK_LOGO_SRC}
                        alt="SearLok"
                        loading="eager"
                        decoding="sync"
                        className="w-3.5 h-3.5 rounded-full object-cover"
                      />
                      <span>{t.madeInNepal}</span>
                    </span>
                    <h2
                      id="ng-intro-title"
                      className="mt-2.5 text-lg sm:text-2xl font-extrabold text-[var(--ng-ink-strong)] leading-snug tracking-tight text-balance"
                    >
                      {t.introTitle}
                    </h2>
                    <p className="mt-1 text-xs sm:text-sm text-[var(--ng-sub)]">
                      {t.introSub}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => onSwitchSpace("search")}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--ng-brand)] hover:bg-[var(--ng-brand-hover)] text-white text-xs font-bold transition-colors cursor-pointer"
                      >
                        <Search className="w-3.5 h-3.5" />
                        <span>Search SearLok</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenBhotu()}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--ng-card)] hover:bg-[var(--ng-fill-2)] text-[var(--ng-ink-strong)] text-xs font-bold transition-colors cursor-pointer"
                      >
                        <img
                          src={PUNTE_AI_LOGO_SRC}
                          alt="PUNTE AI"
                          className="w-4 h-4 rounded-full object-contain p-[1px] bg-white shrink-0"
                        />
                        <span>{t.askBhotu}</span>
                      </button>
                    </div>
                  </div>

                  {/* Right Peeking PUNTE Mascot */}
                  <div className="relative self-end justify-self-end w-[124px] sm:w-[158px] h-[145px] mt-4">
                    <p
                      aria-live="polite"
                      className="absolute right-0 bottom-[122px] z-20 max-w-[165px] px-2.5 py-1.5 rounded-2xl rounded-br-xs bg-[var(--ng-card)] text-[var(--ng-ink-strong)] text-[11.5px] font-bold leading-tight shadow-md text-center"
                    >
                      {PUNTE_LINES[bhotuIdx]}
                    </p>

                    <div className="absolute inset-x-0 top-0 bottom-3 overflow-hidden">
                      <button
                        type="button"
                        onClick={handleBhotuClick}
                        aria-label="Say hi to PUNTE"
                        title="Click PUNTE (पुन्टे)!"
                        className={`absolute left-1/2 -bottom-4 w-[108px] h-[108px] sm:w-[122px] sm:h-[122px] rounded-full overflow-hidden border-0 cursor-pointer ${
                          bhotuHop ? "ng-bhotu-hop" : "ng-bhotu-peek"
                        }`}
                      >
                        <img
                          src={PUNTE_LOGO_SRC}
                          alt="PUNTE (पुन्टे) logo"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover bg-white"
                        />
                      </button>
                    </div>

                    {/* Crimson-Slate Ridge Ledge */}
                    <svg
                      viewBox="0 0 160 40"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                      className="absolute -inset-x-3 -bottom-1 w-[calc(100%+24px)] h-9 pointer-events-none"
                    >
                      <path
                        d="M6 40C18 20 44 9 86 10C122 11 146 22 158 40Z"
                        fill="#f7c2c5"
                        className="dark:fill-[#4d181c]"
                      />
                      <path
                        d="M0 40C12 26 40 16 76 16C114 16 144 26 160 40Z"
                        fill="#e4626a"
                        className="dark:fill-[#8f1c24]"
                      />
                    </svg>
                  </div>
                </div>

                {/* Explore SearLok 8-Card Grid */}
                <div className="p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-[var(--ng-ink-strong)]">
                        {t.exploreNiguro}
                      </h3>
                      <span className="text-[11px] font-semibold text-[var(--ng-brand)]">
                        · {t.allInOne}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenTool("menu")}
                      className="inline-flex items-center gap-0.5 text-xs font-semibold text-[var(--ng-brand)] hover:underline cursor-pointer"
                    >
                      <span>{t.allServices}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {EXPLORE_CARDS.map((card) => (
                      <button
                        key={card.slug}
                        type="button"
                        onClick={() =>
                          card.slug === "search"
                            ? onSwitchSpace("search")
                            : onOpenTool(card.slug === "markets" ? "nepse" : card.slug)
                        }
                        className="group text-left rounded-[12px] p-2.5 bg-[var(--ng-fill)]/70 hover:bg-[var(--ng-fill)] transition-colors cursor-pointer flex flex-col"
                      >
                        <div
                          className="w-full aspect-[16/10] rounded-lg mb-2 flex items-center justify-center overflow-hidden relative"
                          style={{
                            background: `linear-gradient(155deg, hsl(${card.hue} 70% 90%), hsl(${card.hue} 60% 82%))`,
                          }}
                        >
                          <span
                            className="w-9 h-9 rounded-xl bg-white/90 shadow-xs grid place-items-center"
                            style={{ color: `hsl(${card.hue} 75% 38%)` }}
                          >
                            {card.slug === "search" && <Search className="w-4 h-4" />}
                            {card.slug === "markets" && <TrendingUp className="w-4 h-4" />}
                            {card.slug === "trends" && <Sparkles className="w-4 h-4" />}
                            {card.slug === "maps" && <MapPin className="w-4 h-4" />}
                            {card.slug === "cricket" && <Trophy className="w-4 h-4" />}
                            {card.slug === "cinema" && <Clapperboard className="w-4 h-4" />}
                            {card.slug === "radio" && <Radio className="w-4 h-4" />}
                            {card.slug === "horoscope" && <Star className="w-4 h-4" />}
                          </span>
                        </div>
                        <span className="text-xs font-bold text-[var(--ng-ink-strong)] group-hover:text-[var(--ng-brand)] flex items-center justify-between">
                          <span>{lang === "ne" ? card.nameNe : card.name}</span>
                          <ChevronRight className="w-3.5 h-3.5 opacity-45 group-hover:translate-x-0.5 transition-transform" />
                        </span>
                        <span className="text-[11px] text-[var(--ng-sub)] leading-snug mt-0.5 line-clamp-2">
                          {card.line}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </section>
            )}

            {/* 4. NEPSE LIVE MARKET SECTION */}
            {visibleSections.nepse !== false && (
              <section
                aria-labelledby="ng-nepse-title"
                className="rounded-[12px] bg-[var(--ng-card)] p-4 sm:p-5"
              >
                <div className="flex items-center justify-between mb-4">
                  <h2
                    id="ng-nepse-title"
                    className="text-sm font-bold text-[var(--ng-ink-strong)] flex items-center gap-2"
                  >
                    <span className="w-7 h-7 rounded-lg bg-[var(--ng-tile)] text-[var(--ng-brand)] grid place-items-center">
                      <TrendingUp className="w-4 h-4" />
                    </span>
                    <span>NEPSE</span>
                    {nepseData.liveSource && (
                      <span className="text-[10.5px] font-semibold text-[var(--ng-sub)] hidden sm:inline">
                        · {nepseData.liveSource}
                      </span>
                    )}
                  </h2>
                  <div className="flex items-center gap-2.5">
                    {onRefreshNepse && (
                      <button
                        type="button"
                        onClick={onRefreshNepse}
                        disabled={nepseLoading}
                        title="Refresh live NEPSE rates"
                        aria-label="Refresh live NEPSE rates"
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-[var(--ng-fill)] hover:bg-[var(--ng-fill-2)] text-[11px] font-semibold text-[var(--ng-sub)] hover:text-[var(--ng-ink-strong)] transition-colors cursor-pointer disabled:opacity-60"
                      >
                        <RefreshCw className={`w-3 h-3 ${nepseLoading ? "animate-spin" : ""}`} />
                        <span className="hidden sm:inline">{nepseLoading ? "Updating" : "Refresh"}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onOpenTool("nepse")}
                      className="inline-flex items-center gap-0.5 text-xs font-semibold text-[var(--ng-brand)] hover:underline cursor-pointer"
                    >
                      <span>{t.seeAll}</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="rounded-xl bg-[var(--ng-brand)]/[0.07] p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-semibold text-[var(--ng-sub)]">NEPSE Index</span>
                    <div className="flex items-baseline gap-2.5 mt-0.5">
                      <span className="text-2xl sm:text-3xl font-extrabold text-[var(--ng-ink-strong)] tabular-nums">
                        {nepseData.index}
                      </span>
                      <span
                        className={`text-xs sm:text-sm font-bold tabular-nums ${
                          nepseData.isUp ? "text-[var(--ng-up)]" : "text-[var(--ng-red)]"
                        }`}
                      >
                        {nepseData.isUp ? "▲" : "▼"} {nepseData.change}
                      </span>
                    </div>
                    {(nepseData.open || nepseData.high || nepseData.low) && (
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-1 text-[11px] text-[var(--ng-sub)] tabular-nums">
                        {nepseData.open && <span>Open {nepseData.open}</span>}
                        {nepseData.high && <span>High {nepseData.high}</span>}
                        {nepseData.low && <span>Low {nepseData.low}</span>}
                      </div>
                    )}
                  </div>
                  <div className="text-right text-xs">
                    <span className="block font-bold text-[var(--ng-ink-strong)]">
                      {nepseData.status}
                    </span>
                    <span className="block text-[var(--ng-sub)]">{nepseData.asOf}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-3">
                  {nepseData.stats.map((st) => (
                    <div key={st.label} className="rounded-lg bg-[var(--ng-fill)] p-2.5">
                      <span className="block text-[11px] text-[var(--ng-sub)]">{st.label}</span>
                      <strong className="block text-sm font-extrabold text-[var(--ng-ink-strong)] mt-0.5 tabular-nums">
                        {st.value}
                      </strong>
                    </div>
                  ))}
                </div>

                <div className="mt-3.5">
                  <div className="h-2 rounded-full overflow-hidden flex bg-[var(--ng-fill)]">
                    <div
                      className="bg-[var(--ng-up)]"
                      style={{ width: `${nepseData.breadth.advancedPct}%` }}
                    />
                    <div
                      className="bg-slate-400"
                      style={{ width: `${nepseData.breadth.unchangedPct}%` }}
                    />
                    <div
                      className="bg-[var(--ng-red)]"
                      style={{ width: `${nepseData.breadth.declinedPct}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] font-semibold mt-1.5 tabular-nums">
                    <span className="text-[var(--ng-up)]">
                      {nepseData.breadth.advanced} advanced
                    </span>
                    <span className="text-[var(--ng-sub)]">
                      {nepseData.breadth.unchanged} unchanged
                    </span>
                    <span className="text-[var(--ng-red)]">
                      {nepseData.breadth.declined} declined
                    </span>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="inline-flex p-1 rounded-full bg-[var(--ng-fill)] mb-3">
                    <button
                      type="button"
                      onClick={() => setNepseTab("gainers")}
                      className={`px-3.5 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                        nepseTab === "gainers"
                          ? "bg-[var(--ng-card)] text-[var(--ng-up)] shadow-xs"
                          : "text-[var(--ng-sub)]"
                      }`}
                    >
                      Top gainers
                    </button>
                    <button
                      type="button"
                      onClick={() => setNepseTab("losers")}
                      className={`px-3.5 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                        nepseTab === "losers"
                          ? "bg-[var(--ng-card)] text-[var(--ng-red)] shadow-xs"
                          : "text-[var(--ng-sub)]"
                      }`}
                    >
                      Top losers
                    </button>
                  </div>

                  <ul className="divide-y divide-[var(--ng-line)]">
                    {(nepseTab === "gainers"
                      ? nepseData.gainers
                      : nepseData.losers
                    ).map((row) => (
                      <li key={row.symbol}>
                        <button
                          type="button"
                          onClick={() => onOpenTool("nepse")}
                          className="w-full py-2.5 px-1 flex items-center justify-between gap-3 hover:bg-[var(--ng-fill)]/60 rounded-lg transition-colors cursor-pointer text-left"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="w-5 text-xs font-bold text-[var(--ng-faint)] tabular-nums">
                              {row.rank}
                            </span>
                            <div className="min-w-0">
                              <span className="block text-sm font-bold text-[var(--ng-ink-strong)]">
                                {row.symbol}
                              </span>
                              <span className="block text-xs text-[var(--ng-sub)] truncate">
                                {row.name}
                              </span>
                            </div>
                          </div>
                          <div className="text-right shrink-0 tabular-nums">
                            <span className="block text-sm font-bold text-[var(--ng-ink-strong)]">
                              Rs {row.ltp}
                            </span>
                            <span
                              className={`block text-xs font-bold ${
                                nepseTab === "gainers"
                                  ? "text-[var(--ng-up)]"
                                  : "text-[var(--ng-red)]"
                              }`}
                            >
                              {row.pct}
                            </span>
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            )}

            {/* 5. TODAY'S NEPAL SPOTLIGHT NEWS */}
            {visibleSections.news !== false && (
              <section
                aria-labelledby="ng-news-spot"
                className="rounded-[12px] bg-[var(--ng-card)] p-4 sm:p-5"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold text-[var(--ng-sub)]">
                    SearLok News · Kathmandu Desk
                  </span>
                  <button
                    type="button"
                    onClick={() => onSelectStory(SURGING_NEWS[0])}
                    className="inline-flex items-center gap-0.5 text-xs font-semibold text-[var(--ng-brand)] hover:underline cursor-pointer"
                  >
                    <span>Read headlines</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-[220px_1fr] gap-4 items-center">
                  <div className="aspect-[16/10] sm:h-full rounded-xl overflow-hidden bg-[var(--ng-fill)]">
                    <img
                      src="/assets/fast/news_kathmandu_morning.webp"
                      alt="Kathmandu Durbar Square at morning"
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h3
                      id="ng-news-spot"
                      className="text-lg font-extrabold text-[var(--ng-ink-strong)]"
                    >
                      Today’s Nepal, at a glance
                    </h3>
                    <p className="text-sm text-[var(--ng-sub)] mt-1 leading-relaxed">
                      The day’s top stories across Parliament, NEPSE, provincial governance, and Himalayan sports — sorted by topic and easy to read on any screen.
                    </p>
                    <button
                      type="button"
                      onClick={() => onSelectStory(SURGING_NEWS[2])}
                      className="mt-3 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[var(--ng-brand)] hover:bg-[var(--ng-brand-hover)] text-white text-xs font-bold transition-colors cursor-pointer"
                    >
                      <span>Read Top Story</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </section>
            )}

            {/* 6. HOROSCOPE & LIVE NEPALI RADIO */}
            {visibleSections.extra !== false && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <section className="rounded-[12px] bg-[var(--ng-card)] p-4 sm:p-5 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-bold text-[var(--ng-ink-strong)] flex items-center gap-2">
                        <Star className="w-4 h-4 text-amber-500" />
                        <span>Today’s Rashifal</span>
                      </h3>
                      <span className="text-xs text-[var(--ng-sub)]">
                        {lang === "ne" ? cal.bsShortNe : cal.bsShort}
                      </span>
                    </div>
                    <div className="flex gap-1.5 overflow-x-auto pb-2">
                      {HOROSCOPE_SIGNS.map((h) => (
                        <button
                          key={h.sign}
                          type="button"
                          onClick={() => setHoroSign(h.sign)}
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                            horoSign === h.sign
                              ? "bg-[var(--ng-brand)] text-white"
                              : "bg-[var(--ng-fill)] text-[var(--ng-ink)] hover:bg-[var(--ng-fill-2)]"
                          }`}
                        >
                          {h.nep} · {h.sign}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="mt-3 p-3.5 rounded-xl bg-[var(--ng-fill)]/75">
                    <div className="text-xs font-bold text-[var(--ng-ink-strong)]">
                      {currentHoro.nep} ({currentHoro.sign} / {currentHoro.en})
                    </div>
                    <p className="text-xs sm:text-sm text-[var(--ng-sub)] mt-1 leading-relaxed">
                      {currentHoro.text}
                    </p>
                  </div>
                </section>

                <section className="rounded-[12px] bg-[var(--ng-card)] p-4 sm:p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-bold text-[var(--ng-ink-strong)] flex items-center gap-2">
                      <Radio className="w-4 h-4 text-[var(--ng-brand)]" />
                      <span>Nepali FM Radio</span>
                    </h3>
                    <span className="text-xs text-[var(--ng-sub)]">
                      {playingStation ? "Playing preview" : "Select station"}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {RADIO_STATIONS.map((st) => {
                      const active = playingStation === st.id;
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() =>
                            setPlayingStation(active ? null : st.id)
                          }
                          className={`w-full px-3 py-2 rounded-xl flex items-center justify-between gap-2 text-left transition-colors cursor-pointer ${
                            active
                              ? "bg-[var(--ng-brand)]/12 ring-1 ring-[var(--ng-brand)]/40"
                              : "bg-[var(--ng-fill)]/70 hover:bg-[var(--ng-fill)]"
                          }`}
                        >
                          <div className="min-w-0">
                            <span className="block text-xs font-bold text-[var(--ng-ink-strong)] truncate">
                              {st.name} ·{" "}
                              <span className="text-[var(--ng-brand)] tabular-nums">{st.freq}</span>
                            </span>
                            <span className="block text-[11px] text-[var(--ng-sub)] truncate">
                              {st.program} · {st.city}
                            </span>
                          </div>
                          <span
                            className={`w-8 h-8 rounded-full grid place-items-center shrink-0 ${
                              active
                                ? "bg-[var(--ng-brand)] text-white"
                                : "bg-[var(--ng-card)] text-[var(--ng-ink-strong)]"
                            }`}
                          >
                            {active ? (
                              <Pause className="w-3.5 h-3.5" />
                            ) : (
                              <Play className="w-3.5 h-3.5 ml-0.5" />
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              </div>
            )}

            {/* 7. OUR SERVICES 12-TILE GRID */}
            {visibleSections.services !== false && (
              <section className="rounded-[12px] bg-[var(--ng-card)] p-4 sm:p-5">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-bold text-[var(--ng-ink-strong)]">
                    Our services
                  </h2>
                  <button
                    type="button"
                    onClick={() => onOpenTool("menu")}
                    className="inline-flex items-center gap-0.5 text-xs font-semibold text-[var(--ng-brand)] hover:underline cursor-pointer"
                  >
                    <span>{t.allServices}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
                  {SERVICES_GRID.map((svc) => (
                    <button
                      key={svc.name}
                      type="button"
                      onClick={() => onOpenTool(svc.slug)}
                      className="rounded-xl p-3 bg-[var(--ng-fill)]/70 hover:bg-[var(--ng-fill)] text-left transition-colors cursor-pointer"
                    >
                      <span className="block text-xs font-bold text-[var(--ng-ink-strong)]">
                        {svc.name}
                      </span>
                      <span className="block text-[11px] text-[var(--ng-sub)] mt-0.5 truncate">
                        {svc.desc}
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            )}

            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={onOpenCustomize}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--ng-card)] hover:bg-[var(--ng-fill)] text-xs font-bold text-[var(--ng-ink-strong)] transition-colors cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--ng-brand)]" />
                <span>{t.customizeHome}</span>
              </button>
            </div>
          </main>

          {/* Right Sidebar Column */}
          <aside className="space-y-4 xl:sticky xl:top-[76px]">

            <section
              aria-labelledby="ngw-surge-side"
              className="rounded-[12px] bg-[var(--ng-card)] p-4"
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-8 h-8 rounded-lg bg-[var(--ng-tile)] text-[var(--ng-brand)] grid place-items-center shrink-0">
                    <TrendingUp className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <b
                      id="ngw-surge-side"
                      className="block text-sm font-bold text-[var(--ng-ink-strong)] leading-tight"
                    >
                      {t.surgingNow}
                    </b>
                    <small className="block text-[11px] text-[var(--ng-sub)] truncate">
                      {t.surgingSub}
                    </small>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectStory(SURGING_NEWS[0])}
                  className="text-xs font-semibold text-[var(--ng-brand)] hover:underline shrink-0 cursor-pointer"
                >
                  {t.seeAll}
                </button>
              </div>

              <ol className="space-y-3">
                {SURGING_NEWS.map((story) => (
                  <li key={story.rank}>
                    <button
                      type="button"
                      onClick={() => onSelectStory(story)}
                      className="w-full text-left flex items-start gap-2.5 group cursor-pointer"
                    >
                      <span
                        className={`w-5 pt-0.5 text-xs font-extrabold tabular-nums shrink-0 ${
                          story.rank === 1
                            ? "text-[var(--ng-brand)]"
                            : "text-[var(--ng-faint)]"
                        }`}
                      >
                        {story.rank}
                      </span>
                      <div className="flex-1 min-w-0">
                        <span className="block text-[13px] font-bold text-[var(--ng-ink-strong)] group-hover:text-[var(--ng-brand)] transition-colors leading-snug line-clamp-2">
                          {story.title}
                        </span>
                        <span className="block text-[11px] text-[var(--ng-sub)] mt-1">
                          {story.category} · {story.stat}
                        </span>
                      </div>
                      <span className="w-14 h-12 rounded-lg overflow-hidden bg-[var(--ng-fill)] shrink-0">
                        <img
                          src={story.image}
                          alt={story.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            </section>

            <article className="rounded-[12px] bg-[var(--ng-card)] overflow-hidden">
              <div className="px-4 pt-3 pb-2 flex items-center justify-between text-[11px] text-[var(--ng-sub)]">
                <span>Featured · NEPSE</span>
                <button
                  type="button"
                  onClick={() => onOpenTool("nepse")}
                  className="hover:underline cursor-pointer"
                >
                  Market Info
                </button>
              </div>
              <div className="px-4 pb-4">
                <div className="aspect-[16/9] rounded-xl overflow-hidden bg-[var(--ng-fill)] mb-3">
                  <img
                    src="/assets/fast/nepse_financial_banner.webp"
                    alt="Kathmandu business district"
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <h3 className="text-sm font-bold text-[var(--ng-ink-strong)]">
                  The share market, live
                </h3>
                <p className="text-xs text-[var(--ng-sub)] mt-1 leading-relaxed">
                  The NEPSE index, top movers and sectors, updated through the trading day.
                </p>
                <button
                  type="button"
                  onClick={() => onOpenTool("nepse")}
                  className="mt-3 px-4 py-1.5 rounded-full bg-[var(--ng-brand)] hover:bg-[var(--ng-brand-hover)] text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  {t.learnMore}
                </button>
              </div>
            </article>
          </aside>
        </div>
      </div>
    </div>
  );
};
