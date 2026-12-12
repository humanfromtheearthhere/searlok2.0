import React, { useState } from "react";
import {
  X,
  Check,
  MapPin,
  Search,
  Calendar,
  TrendingUp,
  Newspaper,
  CloudSun,
  Sparkles,
  Copy,
  User,
  ChevronLeft,
  ChevronRight,
  Loader2,
  RefreshCw,
} from "lucide-react";
import {
  CityWeather,
  NepseData,
  QUICK_RATES,
  SurgingStory,
  SERVICES_GRID,
} from "../data/niguroData";
import { NiguroLogo } from "./NiguroLogo";
import {
  useLiveNepalCalendar,
  buildBsMonthCalendar,
  bsToAd,
  getBsMonthLength,
  getSpecialForDate,
  getUpcomingNepaliEvents,
  AD_MONTHS_SHORT,
  BS_MONTHS_EN,
  WEEKDAYS_EN,
} from "../utils/nepaliCalendar";
import { fetchWeatherForCoords } from "../services/liveServices";

export type ActiveModalType =
  | null
  | { type: "menu" }
  | { type: "weather" }
  | { type: "patro" }
  | { type: "nepse" }
  | { type: "rates" }
  | { type: "forex" }
  | { type: "unicode" }
  | { type: "customize" }
  | { type: "auth" }
  | { type: "story"; story: SurgingStory }
  | { type: "info"; title: string };

interface UtilityModalsProps {
  modal: ActiveModalType;
  onClose: () => void;
  citiesWeather: CityWeather[];
  selectedCity: CityWeather;
  onSelectCity: (city: CityWeather) => void;
  nepseData: NepseData;
  nepseLoading?: boolean;
  onRefreshNepse?: () => void;
  visibleSections: Record<string, boolean>;
  onToggleSection: (key: string) => void;
  onResetSections: () => void;
  signedInUser: string | null;
  signedInEmail?: string | null;
  signedInPhoto?: string | null;
  authLoading?: boolean;
  authError?: string | null;
  onGoogleSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onOpenTool: (tool: string) => void;
  onOpenBhotu: (prompt?: string) => void;
}

const ROMAN_MAP: Record<string, string> = {
  namaste: "नमस्ते",
  nepal: "नेपाल",
  kathmandu: "काठमाडौँ",
  searlok: "सर्चलोक",
  pokhara: "पोखरा",
  punte: "पुन्टे",
  ramro: "राम्रो",
  dhanyabad: "धन्यवाद",
  mangsir: "मंसिर",
  aaja: "आज",
  bholi: "भोलि",
  subha: "शुभ",
  desh: "देश",
};

const FOREX_RATES = [
  { code: "USD", name: "US Dollar", buy: "135.42", sell: "136.02" },
  { code: "EUR", name: "Euro", buy: "142.88", sell: "143.51" },
  { code: "GBP", name: "British Pound", buy: "172.10", sell: "172.86" },
  { code: "AUD", name: "Australian Dollar", buy: "87.15", sell: "87.54" },
  { code: "INR", name: "Indian Rupee (100)", buy: "160.00", sell: "160.15" },
  { code: "AED", name: "UAE Dirham", buy: "36.87", sell: "37.03" },
];

export const UtilityModals: React.FC<UtilityModalsProps> = ({
  modal,
  onClose,
  citiesWeather,
  selectedCity,
  onSelectCity,
  nepseData,
  nepseLoading = false,
  onRefreshNepse,
  visibleSections,
  onToggleSection,
  onResetSections,
  signedInUser,
  signedInEmail,
  signedInPhoto,
  authLoading,
  authError,
  onGoogleSignIn,
  onSignOut,
  onOpenTool,
  onOpenBhotu,
}) => {
  const cal = useLiveNepalCalendar();
  const [menuSearch, setMenuSearch] = useState("");
  const [viewBsYear, setViewBsYear] = useState(cal.bs.year);
  const [viewBsMonth, setViewBsMonth] = useState(cal.bs.month);
  const [bsDayInput, setBsDayInput] = useState(cal.bs.day);
  const [romanText, setRomanText] = useState("namaste nepal");
  const [copied, setCopied] = useState(false);
  const [locateNote, setLocateNote] = useState("");
  const [locating, setLocating] = useState(false);

  if (!modal) return null;

  const activeMonthMax = getBsMonthLength(viewBsYear, viewBsMonth);
  const clampedDay = Math.min(activeMonthMax, Math.max(1, bsDayInput));
  const selectedAd = bsToAd(viewBsYear, viewBsMonth, clampedDay);
  const selectedSpecial = getSpecialForDate(
    { year: viewBsYear, month: viewBsMonth, day: clampedDay },
    selectedAd
  );
  const patroGrid = buildBsMonthCalendar(viewBsYear, viewBsMonth, cal.bs);
  const upcomingEvents = getUpcomingNepaliEvents(new Date(), 5);

  const convertedUnicode = romanText
    .split(/\s+/)
    .map((w) => ROMAN_MAP[w.toLowerCase()] || w)
    .join(" ");

  if (modal.type === "menu") {
    const filteredServices = SERVICES_GRID.filter(
      (s) =>
        !menuSearch.trim() ||
        s.name.toLowerCase().includes(menuSearch.toLowerCase()) ||
        s.desc.toLowerCase().includes(menuSearch.toLowerCase())
    );

    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label="SearLok Services Menu"
        className="fixed inset-0 z-50 bg-[var(--ng-canvas)] overflow-y-auto"
      >
        <div className="sticky top-0 z-10 bg-[var(--ng-card)] border-b border-[var(--ng-line)] px-4 sm:px-6 h-[56px] flex items-center gap-3">
          <NiguroLogo size="sm" />
          <div className="flex-1 max-w-[460px] mx-auto relative">
            <Search className="w-4 h-4 text-[var(--ng-faint)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={menuSearch}
              onChange={(e) => setMenuSearch(e.target.value)}
              placeholder="Search services, settings and more"
              className="w-full h-9 pl-9 pr-4 rounded-full bg-[var(--ng-fill)] text-sm text-[var(--ng-ink)] outline-none"
            />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="w-9 h-9 rounded-full hover:bg-[var(--ng-fill)] grid place-items-center text-[var(--ng-ink-strong)] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="max-w-[900px] mx-auto p-4 sm:p-8 space-y-6">
          {!signedInUser && (
            <div className="rounded-2xl bg-[var(--ng-card)] p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-[var(--ng-tile)] text-[var(--ng-brand)] grid place-items-center">
                  <User className="w-5 h-5" />
                </span>
                <div>
                  <b className="block text-sm text-[var(--ng-ink-strong)]">Join SearLok</b>
                  <small className="text-xs text-[var(--ng-sub)]">
                    Keep your recent searches, language, and Nepal city preferences
                  </small>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onOpenTool("auth")}
                className="px-4 py-2 rounded-full bg-[var(--ng-brand)] text-white text-xs font-bold cursor-pointer"
              >
                Sign In
              </button>
            </div>
          )}

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--ng-sub)] mb-3">
              Your shortcuts
            </h3>
            <div className="flex flex-wrap gap-2">
              {[
                { label: "Patro", Icon: Calendar, tool: "patro" },
                { label: "News", Icon: Newspaper, tool: "news" },
                { label: "Weather", Icon: CloudSun, tool: "weather" },
                { label: "NEPSE", Icon: TrendingUp, tool: "nepse" },
                { label: "PUNTE (पुन्टे)", Icon: Sparkles, tool: "bhotu" },
              ].map(({ label, Icon, tool }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    onClose();
                    if (tool === "bhotu") onOpenBhotu();
                    else onOpenTool(tool);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[var(--ng-card)] hover:bg-[var(--ng-fill-2)] text-xs font-bold text-[var(--ng-ink-strong)] cursor-pointer"
                >
                  <Icon className="w-3.5 h-3.5 text-[var(--ng-brand)]" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--ng-sub)] mb-3">
              All Services
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {filteredServices.map((svc) => (
                <button
                  key={svc.name}
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenTool(svc.slug);
                  }}
                  className="rounded-xl bg-[var(--ng-card)] p-4 text-left hover:ring-1 hover:ring-[var(--ng-brand)]/40 transition-all cursor-pointer"
                >
                  <span className="block text-sm font-bold text-[var(--ng-ink-strong)]">
                    {svc.name}
                  </span>
                  <span className="block text-xs text-[var(--ng-sub)] mt-1">
                    {svc.desc}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[540px] max-h-[85dvh] overflow-y-auto rounded-2xl bg-[var(--ng-card)] border border-[var(--ng-line)] shadow-2xl p-5"
        onClick={(e) => e.stopPropagation()}
      >
        {modal.type === "weather" && (
          <div>
            <div className="flex items-start justify-between mb-4">
              <div>
                <span className="text-xs font-semibold text-[var(--ng-sub)]">
                  Pick your city
                </span>
                <h2 className="text-lg font-extrabold text-[var(--ng-ink-strong)]">
                  Weather city
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="w-8 h-8 rounded-full hover:bg-[var(--ng-fill)] grid place-items-center text-[var(--ng-sub)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={locating}
              onClick={() => {
                if (!navigator.geolocation) {
                  onSelectCity(citiesWeather[0]);
                  setLocateNote("Geolocation unavailable — set to Kathmandu Valley.");
                  return;
                }
                setLocating(true);
                setLocateNote("Detecting your coordinates & live weather...");
                navigator.geolocation.getCurrentPosition(
                  async (pos) => {
                    const liveCity = await fetchWeatherForCoords(
                      pos.coords.latitude,
                      pos.coords.longitude
                    );
                    setLocating(false);
                    if (liveCity) {
                      onSelectCity(liveCity);
                      setLocateNote(
                        `Live weather updated: ${liveCity.temp}°C · ${liveCity.condition} (${pos.coords.latitude.toFixed(
                          2
                        )}°N, ${pos.coords.longitude.toFixed(2)}°E)`
                      );
                    } else {
                      onSelectCity(citiesWeather[0]);
                      setLocateNote("Could not fetch live weather — showing Kathmandu.");
                    }
                  },
                  () => {
                    setLocating(false);
                    onSelectCity(citiesWeather[0]);
                    setLocateNote("Location permission denied — set to Kathmandu Valley.");
                  },
                  { timeout: 6000 }
                );
              }}
              className="w-full mb-3 py-2.5 px-4 rounded-xl bg-[var(--ng-fill)] hover:bg-[var(--ng-fill-2)] text-xs font-bold text-[var(--ng-ink-strong)] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {locating ? (
                <Loader2 className="w-4 h-4 animate-spin text-[var(--ng-brand)]" />
              ) : (
                <MapPin className="w-4 h-4 text-[var(--ng-brand)]" />
              )}
              <span>{locating ? "Fetching live weather..." : "Use my location"}</span>
            </button>

            {locateNote && (
              <p className="text-xs text-[var(--ng-brand)] font-semibold mb-2 text-center">
                {locateNote}
              </p>
            )}

            <ul className="divide-y divide-[var(--ng-line)]">
              {citiesWeather.map((c) => {
                const active = c.city === selectedCity.city;
                return (
                  <li key={c.city}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectCity(c);
                        onClose();
                      }}
                      className="w-full py-2.5 px-2 flex items-center justify-between text-left hover:bg-[var(--ng-fill)] rounded-lg cursor-pointer"
                    >
                      <div>
                        <span className="text-sm font-bold text-[var(--ng-ink-strong)]">
                          {c.city}
                        </span>
                        <span className="ml-2 text-xs text-[var(--ng-sub)]">
                          {c.cityNe} · {c.temp}°C ({c.condition})
                        </span>
                      </div>
                      {active && <Check className="w-4 h-4 text-[var(--ng-brand)]" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {modal.type === "patro" && (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-xs font-semibold text-[var(--ng-brand)]">
                  SearLok Real-Time Patro · Today: {cal.bsFull} ({cal.adFormatted})
                </span>
                <h2 className="text-xl font-extrabold text-[var(--ng-ink-strong)]">
                  {patroGrid.monthName} {viewBsYear} BS
                </h2>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    if (viewBsMonth === 1) {
                      setViewBsYear((y) => Math.max(2080, y - 1));
                      setViewBsMonth(12);
                    } else {
                      setViewBsMonth((m) => m - 1);
                    }
                  }}
                  aria-label="Previous month"
                  className="w-8 h-8 rounded-full hover:bg-[var(--ng-fill)] grid place-items-center text-[var(--ng-ink)] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setViewBsYear(cal.bs.year);
                    setViewBsMonth(cal.bs.month);
                    setBsDayInput(cal.bs.day);
                  }}
                  className="px-2.5 py-1 rounded-full bg-[var(--ng-fill)] hover:bg-[var(--ng-fill-2)] text-[11px] font-bold text-[var(--ng-brand)] cursor-pointer"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (viewBsMonth === 12) {
                      setViewBsYear((y) => Math.min(2085, y + 1));
                      setViewBsMonth(1);
                    } else {
                      setViewBsMonth((m) => m + 1);
                    }
                  }}
                  aria-label="Next month"
                  className="w-8 h-8 rounded-full hover:bg-[var(--ng-fill)] grid place-items-center text-[var(--ng-ink)] cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Patro"
                  className="w-8 h-8 rounded-full hover:bg-[var(--ng-fill)] grid place-items-center text-[var(--ng-sub)] cursor-pointer ml-1"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* What is Special Today Banner */}
            <div className="rounded-xl bg-[var(--ng-brand)]/8 border border-[var(--ng-brand)]/25 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--ng-brand)] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>
                    {clampedDay === cal.bs.day &&
                    viewBsMonth === cal.bs.month &&
                    viewBsYear === cal.bs.year
                      ? "Special Today"
                      : `Special on ${clampedDay} ${BS_MONTHS_EN[viewBsMonth - 1]}`}
                  </span>
                </span>
                <span className="text-[11px] font-semibold text-[var(--ng-sub)]">
                  {WEEKDAYS_EN[selectedAd.weekday]} · {AD_MONTHS_SHORT[selectedAd.month - 1]} {selectedAd.day}, {selectedAd.year}
                </span>
              </div>
              <p className="text-sm font-extrabold text-[var(--ng-ink-strong)] mt-1">
                {selectedSpecial.title}
              </p>
              <p className="text-xs text-[var(--ng-sub)] mt-0.5 leading-snug">
                {selectedSpecial.description}
              </p>
            </div>

            <div className="grid grid-cols-7 gap-1.5 text-center text-xs bg-[var(--ng-fill)] p-3 rounded-xl tabular-nums">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d, idx) => (
                <span
                  key={d}
                  className={`font-bold pb-1 ${
                    idx === 6 ? "text-[var(--ng-brand)]" : "text-[var(--ng-sub)]"
                  }`}
                >
                  {d}
                </span>
              ))}
              {Array.from({ length: patroGrid.startOffset }).map((_, i) => (
                <span key={`pempty-${i}`} />
              ))}
              {patroGrid.days.map((d) => {
                const isSelected = d.day === clampedDay;
                return (
                  <button
                    key={d.day}
                    type="button"
                    onClick={() => setBsDayInput(d.day)}
                    className={`py-1.5 rounded-lg font-bold cursor-pointer relative transition-colors ${
                      isSelected
                        ? "bg-[var(--ng-brand)] text-white shadow-xs"
                        : d.isToday
                        ? "ring-2 ring-[var(--ng-brand)] text-[var(--ng-brand)] bg-[var(--ng-card)]"
                        : d.isHoliday
                        ? "text-[var(--ng-brand)] hover:bg-[var(--ng-card)]"
                        : "text-[var(--ng-ink-strong)] hover:bg-[var(--ng-card)]"
                    }`}
                  >
                    {d.day}
                    {d.hasEventBadge && !isSelected && (
                      <span
                        className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[var(--ng-brand)]"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="rounded-xl bg-[var(--ng-fill)] p-3.5 flex items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-bold uppercase text-[var(--ng-sub)]">
                  BS ⇄ AD Live Date Converter
                </div>
                <div className="text-sm font-extrabold text-[var(--ng-ink-strong)] mt-0.5 tabular-nums">
                  {clampedDay} {BS_MONTHS_EN[viewBsMonth - 1]}, {viewBsYear} BS ={" "}
                  {AD_MONTHS_SHORT[selectedAd.month - 1]} {selectedAd.day}, {selectedAd.year} AD (
                  {WEEKDAYS_EN[selectedAd.weekday]})
                </div>
              </div>
              <input
                type="number"
                min={1}
                max={activeMonthMax}
                value={clampedDay}
                onChange={(e) =>
                  setBsDayInput(Math.min(activeMonthMax, Math.max(1, Number(e.target.value) || 1)))
                }
                aria-label="BS day"
                className="w-16 h-9 px-2 rounded-lg bg-[var(--ng-card)] text-center text-sm font-bold text-[var(--ng-ink-strong)] tabular-nums"
              />
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase text-[var(--ng-sub)] mb-2">
                Upcoming Events &amp; Holidays
              </h3>
              <div className="space-y-2">
                {upcomingEvents.map((ev) => (
                  <div
                    key={`${ev.day}-${ev.month}`}
                    className="flex items-center justify-between rounded-xl bg-[var(--ng-fill)]/70 px-3 py-2 text-xs gap-2"
                  >
                    <span className="font-bold text-[var(--ng-ink-strong)] truncate">
                      <span className="text-[var(--ng-brand)] mr-1.5">{ev.when}:</span>
                      {ev.day} {ev.month} · {ev.title}
                    </span>
                    <span className="text-[var(--ng-sub)] shrink-0">
                      {ev.weekday} ({ev.adLabel})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {modal.type === "nepse" && (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-xs font-semibold text-[var(--ng-brand)]">
                  Nepal Stock Exchange · {nepseData.status} · {nepseData.asOf}
                </span>
                <h2 className="text-xl font-extrabold text-[var(--ng-ink-strong)] tabular-nums mt-0.5">
                  NEPSE {nepseData.index}{" "}
                  <span
                    className={`text-sm ${
                      nepseData.isUp ? "text-[var(--ng-up)]" : "text-[var(--ng-red)]"
                    }`}
                  >
                    {nepseData.isUp ? "▲" : "▼"} {nepseData.change}
                  </span>
                </h2>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-1 text-[11px] text-[var(--ng-sub)] tabular-nums">
                  {nepseData.open && <span>Open: {nepseData.open}</span>}
                  {nepseData.high && <span>High: {nepseData.high}</span>}
                  {nepseData.low && <span>Low: {nepseData.low}</span>}
                  {nepseData.marketCap && <span>Mkt Cap: {nepseData.marketCap}</span>}
                  {nepseData.liveSource && <span>Source: {nepseData.liveSource}</span>}
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {onRefreshNepse && (
                  <button
                    type="button"
                    onClick={onRefreshNepse}
                    disabled={nepseLoading}
                    title="Refresh live NEPSE"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-[var(--ng-fill)] hover:bg-[var(--ng-fill-2)] text-xs font-semibold text-[var(--ng-ink-strong)] cursor-pointer disabled:opacity-60"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${nepseLoading ? "animate-spin" : ""}`} />
                    <span>{nepseLoading ? "Updating" : "Refresh"}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="w-8 h-8 rounded-full hover:bg-[var(--ng-fill)] grid place-items-center text-[var(--ng-sub)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {nepseData.stats.map((s) => (
                <div key={s.label} className="rounded-xl bg-[var(--ng-fill)] p-3">
                  <span className="text-xs text-[var(--ng-sub)]">{s.label}</span>
                  <b className="block text-sm font-extrabold text-[var(--ng-ink-strong)] tabular-nums mt-0.5">
                    {s.value}
                  </b>
                </div>
              ))}
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase text-[var(--ng-sub)] mb-2">
                Top Gainers
              </h3>
              <div className="space-y-1.5">
                {nepseData.gainers.map((g) => (
                  <div
                    key={g.symbol}
                    className="flex items-center justify-between px-3 py-2 rounded-lg bg-[var(--ng-fill)]/60 text-xs tabular-nums"
                  >
                    <span className="font-bold text-[var(--ng-ink-strong)]">
                      {g.symbol}{" "}
                      <span className="font-normal text-[var(--ng-sub)]">
                        — {g.name}
                      </span>
                    </span>
                    <span className="font-bold text-[var(--ng-up)]">
                      Rs {g.ltp} ({g.pct})
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase text-[var(--ng-sub)] mb-2">
                Top Losers
              </h3>
              <div className="space-y-1.5">
                {nepseData.losers.map((l) => (
                  <div
                    key={l.symbol}
                    className="flex items-center justify-between px-3 py-2 rounded-lg bg-[var(--ng-fill)]/60 text-xs tabular-nums"
                  >
                    <span className="font-bold text-[var(--ng-ink-strong)]">
                      {l.symbol}{" "}
                      <span className="font-normal text-[var(--ng-sub)]">
                        — {l.name}
                      </span>
                    </span>
                    <span className="font-bold text-[var(--ng-red)]">
                      Rs {l.ltp} ({l.pct})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {(modal.type === "rates" || modal.type === "forex") && (
          <div className="space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-semibold text-[var(--ng-brand)]">
                  {cal.bsFull}
                </span>
                <h2 className="text-xl font-extrabold text-[var(--ng-ink-strong)]">
                  Today’s Nepal Rates &amp; NRB Forex
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full hover:bg-[var(--ng-fill)] grid place-items-center text-[var(--ng-sub)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {QUICK_RATES.slice(1).map((r) => (
                <div key={r.id} className="rounded-xl bg-[var(--ng-fill)] p-3">
                  <span className="text-xs text-[var(--ng-sub)]">{r.label}</span>
                  <b className="block text-base font-extrabold text-[var(--ng-ink-strong)] tabular-nums">
                    {r.value}
                  </b>
                  <span className="text-[11px] text-[var(--ng-faint)]">{r.sub}</span>
                </div>
              ))}
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase text-[var(--ng-sub)] mb-2">
                NRB Foreign Exchange (NPR)
              </h3>
              <div className="divide-y divide-[var(--ng-line)] text-xs tabular-nums">
                {FOREX_RATES.map((fx) => (
                  <div key={fx.code} className="py-2 flex items-center justify-between">
                    <span className="font-bold text-[var(--ng-ink-strong)]">
                      {fx.code}{" "}
                      <span className="font-normal text-[var(--ng-sub)]">
                        · {fx.name}
                      </span>
                    </span>
                    <span className="text-[var(--ng-ink)]">
                      Buy <b>{fx.buy}</b> · Sell <b>{fx.sell}</b>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {modal.type === "unicode" && (
          <div className="space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-semibold text-[var(--ng-brand)]">
                  SearLok Tools
                </span>
                <h2 className="text-lg font-extrabold text-[var(--ng-ink-strong)]">
                  Romanized Nepali Unicode Typing
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full hover:bg-[var(--ng-fill)] grid place-items-center text-[var(--ng-sub)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--ng-sub)] mb-1">
                Type words (try: namaste nepal, kathmandu, pokhara, searlok, dhanyabad)
              </label>
              <textarea
                rows={3}
                value={romanText}
                onChange={(e) => setRomanText(e.target.value)}
                className="w-full rounded-xl bg-[var(--ng-fill)] p-3 text-sm text-[var(--ng-ink)] outline-none"
              />
            </div>

            <div className="rounded-xl bg-[var(--ng-fill)] p-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-[var(--ng-brand)]">
                  Nepali Unicode Output
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(convertedUnicode);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1500);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[var(--ng-ink-strong)] cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copied ? "Copied" : "Copy"}</span>
                </button>
              </div>
              <p className="text-base font-semibold text-[var(--ng-ink-strong)]">
                {convertedUnicode}
              </p>
            </div>
          </div>
        )}

        {modal.type === "story" && (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-xs font-bold text-[var(--ng-brand)]">
                  {modal.story.category} · {modal.story.stat}
                </span>
                <h2 className="text-lg font-extrabold text-[var(--ng-ink-strong)] mt-1 leading-snug">
                  {modal.story.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full hover:bg-[var(--ng-fill)] grid place-items-center text-[var(--ng-sub)] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="aspect-[16/9] rounded-xl overflow-hidden bg-[var(--ng-fill)]">
              <img
                src={modal.story.image}
                alt={modal.story.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <p className="text-sm leading-relaxed text-[var(--ng-ink)]">
              {modal.story.summary}
            </p>

            <div className="pt-2 flex items-center justify-between border-t border-[var(--ng-line)]">
              <span className="text-xs text-[var(--ng-sub)]">
                SearLok News Desk · {modal.story.timeAgo}
              </span>
              <button
                type="button"
                onClick={() => {
                  const title = modal.story.title;
                  onClose();
                  onOpenBhotu(`Explain the context behind this Nepal news: ${title}`);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[var(--ng-brand)] text-white text-xs font-bold cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Ask PUNTE (पुन्टे) about this</span>
              </button>
            </div>
          </div>
        )}

        {modal.type === "customize" && (
          <div className="space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-extrabold text-[var(--ng-ink-strong)]">
                  Customize home
                </h2>
                <p className="text-xs text-[var(--ng-sub)]">
                  {signedInUser
                    ? "Choose what shows in Discover. Synced across devices via your SearLok account."
                    : "Choose what shows in Discover. Saved in this browser."}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full hover:bg-[var(--ng-fill)] grid place-items-center text-[var(--ng-sub)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="divide-y divide-[var(--ng-line)]">
              {[
                { key: "today", label: "Today & Nepali Calendar" },
                { key: "intro", label: "Made in Nepal & Explore SearLok" },
                { key: "nepse", label: "NEPSE Live Market" },
                { key: "news", label: "Today's Nepal News" },
                { key: "extra", label: "Rashifal & Nepali FM Radio" },
                { key: "services", label: "Our Services Grid" },
              ].map((sec) => {
                const enabled = visibleSections[sec.key] !== false;
                return (
                  <div
                    key={sec.key}
                    className="py-3 flex items-center justify-between"
                  >
                    <span className="text-sm font-semibold text-[var(--ng-ink-strong)]">
                      {sec.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleSection(sec.key)}
                      aria-pressed={enabled}
                      className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer ${
                        enabled ? "bg-[var(--ng-brand)]" : "bg-[var(--ng-fill-2)]"
                      }`}
                    >
                      <span
                        className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                          enabled ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-between pt-2">
              <button
                type="button"
                onClick={onResetSections}
                className="px-4 py-2 rounded-full bg-[var(--ng-fill)] text-xs font-bold text-[var(--ng-ink-strong)] cursor-pointer"
              >
                Reset to Default
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 rounded-full bg-[var(--ng-brand)] text-white text-xs font-bold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        )}

        {modal.type === "auth" && (
          <div className="space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-semibold text-[var(--ng-brand)]">
                  SearLok ID · Cloud Sync
                </span>
                <h2 className="text-lg font-extrabold text-[var(--ng-ink-strong)]">
                  {signedInUser ? `Signed in as ${signedInUser}` : "Sign in to SearLok"}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full hover:bg-[var(--ng-fill)] grid place-items-center text-[var(--ng-sub)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {signedInUser ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3 rounded-xl bg-[var(--ng-fill)] p-3.5">
                  {signedInPhoto ? (
                    <img
                      src={signedInPhoto}
                      alt={signedInUser}
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-full object-cover border border-[var(--ng-line)] shrink-0"
                    />
                  ) : (
                    <span className="w-11 h-11 rounded-full bg-[var(--ng-brand)]/15 text-[var(--ng-brand)] grid place-items-center shrink-0">
                      <User className="w-5 h-5" />
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold text-[var(--ng-ink-strong)] truncate">
                      {signedInUser}
                    </p>
                    {signedInEmail && (
                      <p className="text-xs text-[var(--ng-sub)] truncate">
                        {signedInEmail}
                      </p>
                    )}
                  </div>
                </div>
                <p className="text-xs text-[var(--ng-sub)] leading-relaxed">
                  Your recent searches, language, Nepal weather city, theme, and Discover preferences are securely synced to your SearLok cloud account.
                </p>
                <button
                  type="button"
                  disabled={authLoading}
                  onClick={async () => {
                    await onSignOut();
                    onClose();
                  }}
                  className="w-full py-2.5 rounded-full bg-[var(--ng-fill)] hover:bg-[var(--ng-fill-2)] text-xs font-bold text-[var(--ng-red)] cursor-pointer disabled:opacity-60"
                >
                  {authLoading ? "Signing out..." : "Sign Out"}
                </button>
              </div>
            ) : (
              <div className="space-y-3.5">
                <p className="text-xs text-[var(--ng-sub)] leading-relaxed">
                  Sign in with your Google account to save and sync your recent searches, preferred Nepal weather city, language, and Discover layout across devices.
                </p>
                {authError && (
                  <div className="rounded-xl bg-[var(--ng-red)]/10 border border-[var(--ng-red)]/25 px-3 py-2 text-xs text-[var(--ng-red)] font-medium">
                    {authError}
                  </div>
                )}
                <button
                  type="button"
                  disabled={authLoading}
                  onClick={async () => {
                    await onGoogleSignIn();
                  }}
                  className="w-full py-2.5 px-4 rounded-full bg-[var(--ng-brand)] hover:bg-[var(--ng-brand-hover)] text-white text-xs font-bold flex items-center justify-center gap-2.5 shadow-xs transition-colors cursor-pointer disabled:opacity-60"
                >
                  {authLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <span className="w-5 h-5 rounded-full bg-white grid place-items-center shrink-0">
                      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" aria-hidden="true">
                        <path
                          fill="#EA4335"
                          d="M12 5.04c1.64 0 3.12.56 4.28 1.66l3.21-3.21C17.55 1.68 14.98.6 12 .6 7.45.6 3.53 3.21 1.64 7.01l3.74 2.9C6.26 7.22 8.9 5.04 12 5.04z"
                        />
                        <path
                          fill="#4285F4"
                          d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.71 2.88c2.17-2 3.71-4.95 3.71-8.7z"
                        />
                        <path
                          fill="#FBBC05"
                          d="M5.38 14.09A6.96 6.96 0 0 1 5 12c0-.73.13-1.43.36-2.09L1.64 7.01A11.37 11.37 0 0 0 .4 12c0 1.84.44 3.58 1.24 5.09l3.74-3z"
                        />
                        <path
                          fill="#34A853"
                          d="M12 23.4c3.24 0 5.95-1.07 7.94-2.91l-3.71-2.88c-1.08.72-2.45 1.15-4.23 1.15-3.1 0-5.74-2.18-6.62-5.09l-3.74 2.9C3.53 20.79 7.45 23.4 12 23.4z"
                        />
                      </svg>
                    </span>
                  )}
                  <span>{authLoading ? "Connecting to Google..." : "Continue with Google"}</span>
                </button>
              </div>
            )}
          </div>
        )}

        {modal.type === "info" && (
          <div className="space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs font-semibold text-[var(--ng-brand)]">
                  SearLok Portal
                </span>
                <h2 className="text-lg font-extrabold text-[var(--ng-ink-strong)]">
                  {modal.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full hover:bg-[var(--ng-fill)] grid place-items-center text-[var(--ng-sub)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-[var(--ng-ink)] leading-relaxed">
              {modal.title === "Privacy"
                ? "SearLok respects your privacy. Your recent searches, language choice, and selected Nepal city stay in your browser and are never sold to third parties."
                : modal.title === "Terms"
                ? "By using SearLok, you agree to use our live web search, PUNTE (पुन्टे) assistant, and Nepal portal utilities responsibly and in compliance with applicable laws."
                : modal.title === "Community Guidelines"
                ? "SearLok promotes accurate, respectful, and helpful information across English and Nepali search results, keeping public discourse constructive and safe."
                : modal.title === "Editorial Policy"
                ? "News wires, NEPSE market indicators, and daily Nepal utilities on SearLok prioritize verified primary sources and transparent source attribution."
                : modal.title === "Disclaimer"
                ? "Live web search snippets, market quotes, and daily commodity rates are surfaced for informational convenience. Always confirm critical financial or official filings directly with primary authorities."
                : modal.title === "Help" || modal.title === "Contact Us" || modal.title === "Send feedback"
                ? "Need help with SearLok search, PUNTE (पुन्टे), or Nepali Patro & market tools? Reach our team at support@searlok.com or try asking PUNTE directly."
                : "SearLok is Nepal’s homegrown search engine and internet portal bringing together live English & Nepali web search, PUNTE (पुन्टे) AI, Bikram Sambat Patro, NEPSE live markets, Nepal news, and weather."}
            </p>
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-full bg-[var(--ng-brand)] text-white text-xs font-bold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
