import React, { useState } from "react";
import {
  Home,
  Search,
  Newspaper,
  SquarePlay,
  Image as ImageIcon,
  ShoppingBag,
  Clapperboard,
  ChevronDown,
  Map as MapIcon,
  Globe,
  BookOpen,
  X,
} from "lucide-react";

export type SidebarTabId =
  | "All"
  | "News"
  | "Videos"
  | "Images"
  | "Shopping"
  | "Maps"
  | "Facts"
  | "Nepal";

interface NepalSearchSidebarProps {
  activeTab: SidebarTabId | "Home";
  onHome: () => void;
  onSelectTab: (tab: SidebarTabId) => void;
  onClose?: () => void;
  className?: string;
}

export const NepalSearchSidebar: React.FC<NepalSearchSidebarProps> = ({
  activeTab,
  onHome,
  onSelectTab,
  onClose,
  className = "",
}) => {
  const [moreOpen, setMoreOpen] = useState(false);

  const navItems: Array<{
    id: SidebarTabId;
    label: string;
    Icon: React.FC<{ className?: string; strokeWidth?: number }>;
  }> = [
    { id: "All", label: "Search", Icon: Search },
    { id: "News", label: "News", Icon: Newspaper },
    { id: "Videos", label: "Videos", Icon: SquarePlay },
    { id: "Images", label: "Images", Icon: ImageIcon },
    { id: "Shopping", label: "Shopping", Icon: ShoppingBag },
  ];

  const isMoreActive =
    activeTab === "Maps" || activeTab === "Facts" || activeTab === "Nepal";

  return (
    <aside
      aria-label="SearLok navigation sidebar"
      className={`relative flex flex-col items-center w-[76px] shrink-0 rounded-[24px] bg-[#fff4f5] dark:bg-[var(--ng-card)] border border-[#f8dce0] dark:border-[var(--ng-line)] shadow-[0_8px_24px_rgba(225,10,23,0.06)] pt-2 overflow-visible select-none ${className}`}
    >
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          title="Close sidebar"
          aria-label="Close sidebar"
          className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[var(--ng-card)] border border-[var(--ng-line)] shadow-sm grid place-items-center text-[var(--ng-sub)] hover:text-[var(--ng-brand)] hover:border-[var(--ng-brand)]/40 transition-colors cursor-pointer z-30"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}

      <div className="w-full px-1.5 space-y-1">
        <button
          type="button"
          onClick={() => {
            setMoreOpen(false);
            onHome();
          }}
          className={`w-full py-2.5 px-1 rounded-[16px] flex flex-col items-center gap-1 transition-colors cursor-pointer ${
            activeTab === "Home"
              ? "bg-[#ffdadd] dark:bg-[var(--ng-brand)]/20 text-[#e10a17] dark:text-[#ff5964]"
              : "text-[#374151] dark:text-[var(--ng-sub)] hover:bg-white/80 dark:hover:bg-[var(--ng-fill)]"
          }`}
        >
          <Home className="w-[19px] h-[19px]" strokeWidth={2.1} />
          <span className="text-[11px] font-bold leading-none">Home</span>
        </button>

        {navItems.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                setMoreOpen(false);
                onSelectTab(id);
              }}
              className={`w-full py-2 px-1 rounded-[16px] flex flex-col items-center gap-1 transition-colors cursor-pointer ${
                active
                  ? "bg-[#ffdadd] dark:bg-[var(--ng-brand)]/20 text-[#e10a17] dark:text-[#ff5964]"
                  : "text-[#374151] dark:text-[var(--ng-sub)] hover:bg-white/80 dark:hover:bg-[var(--ng-fill)] hover:text-[#111827] dark:hover:text-[var(--ng-ink-strong)]"
              }`}
            >
              <Icon className="w-[18px] h-[18px]" strokeWidth={1.9} />
              <span className="text-[11px] font-semibold leading-none">{label}</span>
            </button>
          );
        })}

        <div className="relative w-full">
          <button
            type="button"
            onClick={() => setMoreOpen((v) => !v)}
            aria-expanded={moreOpen}
            className={`w-full py-2 px-1 rounded-[16px] flex flex-col items-center gap-1 transition-colors cursor-pointer ${
              isMoreActive || moreOpen
                ? "bg-[#ffdadd] dark:bg-[var(--ng-brand)]/20 text-[#e10a17] dark:text-[#ff5964]"
                : "text-[#374151] dark:text-[var(--ng-sub)] hover:bg-white/80 dark:hover:bg-[var(--ng-fill)] hover:text-[#111827] dark:hover:text-[var(--ng-ink-strong)]"
            }`}
          >
            <Clapperboard className="w-[18px] h-[18px]" strokeWidth={1.9} />
            <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold leading-none">
              <span>More</span>
              <ChevronDown className="w-2.5 h-2.5" />
            </span>
          </button>

          {moreOpen && (
            <div className="absolute left-full top-0 ml-2 w-36 rounded-2xl bg-[var(--ng-card)] border border-[var(--ng-line)] shadow-xl p-1.5 z-40">
              {[
                { id: "Maps" as const, label: "Maps", Icon: MapIcon },
                { id: "Nepal" as const, label: "Nepal", Icon: Globe },
                { id: "Facts" as const, label: "Facts", Icon: BookOpen },
              ].map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    onSelectTab(id);
                  }}
                  className={`w-full px-2.5 py-2 rounded-xl flex items-center gap-2 text-xs font-semibold transition-colors cursor-pointer ${
                    activeTab === id
                      ? "bg-[#ffdadd]/70 dark:bg-[var(--ng-brand)]/20 text-[var(--ng-brand)]"
                      : "text-[var(--ng-ink)] hover:bg-[var(--ng-fill)]"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Pagoda Temple inside Sidebar */}
      <div className="w-full mt-2 rounded-b-[23px] overflow-hidden pointer-events-none">
        <img
          src="/assets/fast/sidebar-temple.webp"
          alt="Nepalese pagoda temple"
          loading="eager"
          decoding="async"
          referrerPolicy="no-referrer"
          className="w-full h-auto block object-contain opacity-95 dark:opacity-80"
        />
      </div>
    </aside>
  );
};

export const NepalTopMountains: React.FC<{ subtle?: boolean }> = ({ subtle = false }) => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute top-0 inset-x-0 overflow-hidden select-none flex justify-center z-0"
  >
    <img
      src="/assets/fast/top-mountains.webp"
      alt=""
      loading="eager"
      decoding="async"
      fetchPriority="high"
      referrerPolicy="no-referrer"
      className={`w-full max-w-[1160px] h-auto aspect-[1296/267] object-contain object-top transition-opacity duration-300 ${
        subtle ? "opacity-65 dark:opacity-25" : "opacity-90 dark:opacity-30"
      }`}
      style={{
        maskImage: "linear-gradient(to bottom, rgba(0,0,0,1) 68%, rgba(0,0,0,0) 100%)",
        WebkitMaskImage:
          "linear-gradient(to bottom, rgba(0,0,0,1) 68%, rgba(0,0,0,0) 100%)",
      }}
    />
  </div>
);

export const NepalBottomTemples: React.FC = () => (
  <div
    aria-hidden="true"
    className="w-full overflow-hidden pointer-events-none select-none flex justify-center pt-2"
  >
    <img
      src="/assets/fast/bottom-temples.webp"
      alt=""
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      className="w-full max-w-[1360px] h-auto max-h-[210px] object-contain object-bottom opacity-95 dark:opacity-55"
      style={{
        maskImage:
          "linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)",
        WebkitMaskImage:
          "linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)",
      }}
    />
  </div>
);

export const NepalFixedBottomRibbon: React.FC<{ active?: boolean }> = ({
  active = false,
}) => (
  <div
    aria-hidden="true"
    className={`fixed bottom-0 inset-x-0 z-20 pointer-events-none select-none overflow-hidden flex justify-center bg-gradient-to-t from-[var(--ng-canvas)]/90 via-[var(--ng-canvas)]/45 to-transparent ${
      active ? "ng-bottom-ribbon-shimmer" : ""
    }`}
  >
    <img
      src="/assets/fast/bottom-border-strip.webp"
      alt=""
      loading="eager"
      decoding="sync"
      referrerPolicy="no-referrer"
      className="w-full max-w-[1440px] h-[15px] sm:h-[18px] object-cover object-center opacity-95 dark:opacity-80"
      style={{
        maskImage:
          "linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%)",
        WebkitMaskImage:
          "linear-gradient(to right, transparent 0%, black 4%, black 96%, transparent 100%)",
      }}
    />
  </div>
);

