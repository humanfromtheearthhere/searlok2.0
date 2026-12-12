import React, { useState } from "react";
import {
  ArrowRight,
  Compass,
  Home,
  Moon,
  Search,
  Sparkles,
  Sun,
  TrendingUp,
  CalendarDays,
} from "lucide-react";
import { NiguroLogo } from "./NiguroLogo";
import searlokRobotArt from "../assets/images/searlok_404_robot_1797080355163.jpg";

interface NotFoundPageProps {
  requestedPath: string;
  darkMode: boolean;
  onToggleDark: () => void;
  onGoHome: () => void;
  onGoDiscover: () => void;
  onSearchSubmit: (query: string) => void;
  onOpenAuth: () => void;
  onOpenBhotu: () => void;
  onOpenTool: (tool: string) => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({
  requestedPath,
  darkMode,
  onToggleDark,
  onGoHome,
  onGoDiscover,
  onSearchSubmit,
  onOpenAuth,
  onOpenBhotu,
  onOpenTool,
}) => {
  const [query, setQuery] = useState("");
  const [artFailed, setArtFailed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = query.trim();
    if (!clean) {
      onGoHome();
      return;
    }
    onSearchSubmit(clean);
  };

  return (
    <div className="min-h-dvh flex flex-col bg-[var(--ng-canvas)] text-[var(--ng-ink)] transition-colors duration-200">
      {/* Top Bar: Official Circular SearLok Logo + Clean Single-Row Nav + Primary Home Action */}
      <header className="sticky top-0 z-30 h-[56px] bg-[var(--ng-card)]/95 backdrop-blur-md border-b border-[var(--ng-line)]">
        <div className="max-w-[1160px] h-full mx-auto px-4 sm:px-6 flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={onGoHome}
            aria-label="SearLok Home"
            className="inline-flex items-center cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ng-brand)] rounded-lg"
          >
            <NiguroLogo size="sm" />
          </button>

          <nav
            aria-label="SearLok quick navigation"
            className="hidden md:flex items-center gap-6 text-[13.5px] font-medium text-[var(--ng-sub)]"
          >
            <button
              type="button"
              onClick={onGoHome}
              className="hover:text-[var(--ng-brand)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Web Search
            </button>
            <button
              type="button"
              onClick={onGoDiscover}
              className="hover:text-[var(--ng-brand)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Discover
            </button>
            <button
              type="button"
              onClick={() => onOpenTool("nepse")}
              className="hover:text-[var(--ng-brand)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              NEPSE Live
            </button>
            <button
              type="button"
              onClick={() => onOpenTool("patro")}
              className="hover:text-[var(--ng-brand)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Nepal Patro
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
              onClick={onOpenAuth}
              className="hidden sm:inline-flex items-center px-3.5 py-1.5 rounded-lg text-[13px] font-semibold text-[var(--ng-ink-strong)] hover:bg-[var(--ng-fill)] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Sign in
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

      {/* Main Centered Red-Themed 404 Split Hero */}
      <main className="flex-1 flex flex-col justify-center max-w-[1040px] w-full mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-8 md:gap-12">
          {/* Left Column: Official Logo + Classic 404 Copy + Quick Search & CTA */}
          <div className="md:col-span-7 space-y-6">
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--ng-brand)] rounded-xl"
              aria-label="Go to SearLok Homepage"
            >
              <NiguroLogo size="lg" />
            </button>

            <div className="space-y-3">
              <h1 className="text-[28px] sm:text-[34px] leading-[1.2] tracking-tight font-ng-head">
                <strong className="font-extrabold text-[var(--ng-brand)] tabular-nums">
                  404.
                </strong>{" "}
                <span className="font-semibold text-[var(--ng-ink-strong)]">
                  That’s an error.
                </span>
              </h1>

              <p className="text-[15.5px] sm:text-[16px] leading-[1.6] text-[var(--ng-ink)] max-w-[54ch]">
                The requested URL{" "}
                <code className="px-1.5 py-0.5 rounded-md bg-[var(--ng-tile)] text-[var(--ng-brand)] font-mono text-[13.5px] font-medium break-all">
                  {requestedPath || "/"}
                </code>{" "}
                was not found on this server.{" "}
                <span className="text-[var(--ng-sub)]">That’s all we know.</span>
              </p>
            </div>

            {/* Direct SearLok Search Box */}
            <form
              onSubmit={handleSubmit}
              className="max-w-[490px] flex items-center gap-2 p-1.5 rounded-xl bg-[var(--ng-card)] border border-[var(--ng-line)] focus-within:border-[var(--ng-brand)] transition-colors shadow-[0_2px_10px_rgba(225,10,23,0.05)]"
            >
              <Search className="w-4 h-4 ml-2.5 text-[var(--ng-brand)] shrink-0" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search anything you want on SearLok..."
                aria-label="Search SearLok instead"
                className="flex-1 min-w-0 bg-transparent text-[14.5px] text-[var(--ng-ink-strong)] placeholder:text-[var(--ng-faint)] py-1.5 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--ng-brand)] hover:bg-[var(--ng-brand-hover)] text-white text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>Search</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>

            {/* Primary & Secondary Navigation Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onGoHome}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--ng-brand)] hover:bg-[var(--ng-brand-hover)] text-white text-[14px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-[0_6px_18px_rgba(225,10,23,0.22)]"
              >
                <Home className="w-4 h-4" />
                <span>Go to Homepage</span>
              </button>

              <button
                type="button"
                onClick={onGoDiscover}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--ng-card)] hover:bg-[var(--ng-tile)] text-[var(--ng-ink-strong)] hover:text-[var(--ng-brand)] border border-[var(--ng-line)] text-[14px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Compass className="w-4 h-4 text-[var(--ng-brand)]" />
                <span>Explore Discover Portal</span>
              </button>
            </div>
          </div>

          {/* Right Column: Crimson-Themed Broken Robot Illustration */}
          <div className="md:col-span-5 flex items-center justify-center">
            <div className="relative w-full max-w-[340px] sm:max-w-[380px] aspect-square flex items-center justify-center">
              <div
                aria-hidden="true"
                className="absolute inset-6 rounded-full bg-[radial-gradient(circle,rgba(225,10,23,0.11)_0%,rgba(225,10,23,0)_72%)] pointer-events-none"
              />
              {!artFailed ? (
                <div className="relative w-full h-full flex items-center justify-center rounded-3xl dark:bg-[#fff8f8] dark:p-4 dark:border dark:border-[#e10a17]/20">
                  <img
                    src={searlokRobotArt}
                    alt="SearLok 404 red robot illustration"
                    referrerPolicy="no-referrer"
                    onError={() => setArtFailed(true)}
                    className="w-full h-full object-contain mix-blend-multiply dark:mix-blend-normal select-none"
                  />
                </div>
              ) : (
                <div className="w-full h-full rounded-3xl bg-[var(--ng-card)] border border-[var(--ng-line)] grid place-items-center p-8 text-center">
                  <div className="space-y-2">
                    <span className="font-ng-head text-6xl font-extrabold text-[var(--ng-brand)] tabular-nums">
                      404
                    </span>
                    <p className="text-sm text-[var(--ng-sub)]">
                      Page not found on SearLok
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Clean Horizontal Quick-Explore Strip Encouraging Visitors to Check Out SearLok */}
        <section
          aria-label="Popular destinations on SearLok"
          className="mt-12 pt-8 border-t border-[var(--ng-line)]"
        >
          <div className="flex items-center justify-between gap-4 mb-4">
            <h2 className="text-[14px] font-bold text-[var(--ng-ink-strong)]">
              Explore SearLok — Nepal’s Search Engine & Portal
            </h2>
            <button
              type="button"
              onClick={onGoHome}
              className="text-[13px] font-semibold text-[var(--ng-brand)] hover:underline cursor-pointer whitespace-nowrap shrink-0"
            >
              Open main site →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <button
              type="button"
              onClick={onGoHome}
              className="group text-left p-4 rounded-xl bg-[var(--ng-card)] border border-[var(--ng-line)] hover:border-[var(--ng-brand)]/50 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="w-8 h-8 rounded-lg bg-[var(--ng-tile)] text-[var(--ng-brand)] grid place-items-center">
                  <Search className="w-4 h-4" />
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[var(--ng-faint)] group-hover:text-[var(--ng-brand)] transition-colors" />
              </div>
              <div className="text-[14px] font-bold text-[var(--ng-ink-strong)] group-hover:text-[var(--ng-brand)] transition-colors">
                SearLok Search
              </div>
              <p className="text-[12.5px] text-[var(--ng-sub)] mt-1 leading-snug">
                Instant web, news, videos, maps, and shopping search.
              </p>
            </button>

            <button
              type="button"
              onClick={onOpenBhotu}
              className="group text-left p-4 rounded-xl bg-[var(--ng-card)] border border-[var(--ng-line)] hover:border-[var(--ng-brand)]/50 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="w-8 h-8 rounded-lg bg-[var(--ng-tile)] text-[var(--ng-brand)] grid place-items-center">
                  <Sparkles className="w-4 h-4" />
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[var(--ng-faint)] group-hover:text-[var(--ng-brand)] transition-colors" />
              </div>
              <div className="text-[14px] font-bold text-[var(--ng-ink-strong)] group-hover:text-[var(--ng-brand)] transition-colors">
                PUNTE AI Assistant
              </div>
              <p className="text-[12.5px] text-[var(--ng-sub)] mt-1 leading-snug">
                Ask anything in Nepali or English with live web answers.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onOpenTool("nepse")}
              className="group text-left p-4 rounded-xl bg-[var(--ng-card)] border border-[var(--ng-line)] hover:border-[var(--ng-brand)]/50 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="w-8 h-8 rounded-lg bg-[var(--ng-tile)] text-[var(--ng-brand)] grid place-items-center">
                  <TrendingUp className="w-4 h-4" />
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[var(--ng-faint)] group-hover:text-[var(--ng-brand)] transition-colors" />
              </div>
              <div className="text-[14px] font-bold text-[var(--ng-ink-strong)] group-hover:text-[var(--ng-brand)] transition-colors">
                Live NEPSE Market
              </div>
              <p className="text-[12.5px] text-[var(--ng-sub)] mt-1 leading-snug">
                Real-time index, market breadth, turnover, and movers.
              </p>
            </button>

            <button
              type="button"
              onClick={() => onOpenTool("patro")}
              className="group text-left p-4 rounded-xl bg-[var(--ng-card)] border border-[var(--ng-line)] hover:border-[var(--ng-brand)]/50 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="w-8 h-8 rounded-lg bg-[var(--ng-tile)] text-[var(--ng-brand)] grid place-items-center">
                  <CalendarDays className="w-4 h-4" />
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[var(--ng-faint)] group-hover:text-[var(--ng-brand)] transition-colors" />
              </div>
              <div className="text-[14px] font-bold text-[var(--ng-ink-strong)] group-hover:text-[var(--ng-brand)] transition-colors">
                Nepal Patro & Rates
              </div>
              <p className="text-[12.5px] text-[var(--ng-sub)] mt-1 leading-snug">
                Bikram Sambat calendar, forex rates, and live weather.
              </p>
            </button>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--ng-line)] bg-[var(--ng-card)]/60">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3 text-[12.5px] text-[var(--ng-sub)]">
          <span>SearLok · Nepal’s Search Engine & Internet Portal</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onGoHome}
              className="hover:text-[var(--ng-brand)] transition-colors cursor-pointer"
            >
              Homepage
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
