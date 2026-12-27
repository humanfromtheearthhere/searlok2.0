import React from "react";
import { COPY, LangCode } from "../data/niguroData";
import { NiguroLogo } from "./NiguroLogo";
import { useLiveNepalCalendar } from "../utils/nepaliCalendar";

interface FooterProps {
  lang: LangCode;
  onOpenInfoPage: (title: string) => void;
  onOpenDevelopers?: () => void;
  onOpenBrowser?: () => void;
}

const SITE_LINKS = [
  "About",
  "Browser",
  "Developers",
  "Help",
  "Contact Us",
  "Send feedback",
];

const POLICY_LINKS = [
  "Privacy",
  "Terms",
  "Community Guidelines",
  "Editorial Policy",
  "Disclaimer",
];

export const Footer: React.FC<FooterProps> = ({
  lang,
  onOpenInfoPage,
  onOpenDevelopers,
  onOpenBrowser,
}) => {
  const t = COPY[lang];
  const cal = useLiveNepalCalendar();

  return (
    <footer className="w-full pt-4 pb-20 md:pb-8 text-[var(--ng-sub)] mt-auto">
      <div className="max-w-[1100px] mx-auto px-6 md:px-12 py-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3 md:gap-4 mb-4 pb-3 border-b border-[var(--ng-ft-rule)]">
          <p className="text-[13px] font-medium text-center md:text-left m-0">
            {t.footerTagline}
          </p>

          <div className="flex items-center gap-2">
            {[
              {
                label: "X / Twitter",
                path: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z",
              },
              {
                label: "Facebook",
                path: "M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z",
              },
              {
                label: "YouTube",
                path: "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z",
              },
              {
                label: "LinkedIn",
                path: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 1 1 0-4.125 2.062 2.062 0 0 1 0 4.125zM7.119 20.452H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z",
              },
            ].map((soc) => (
              <button
                key={soc.label}
                type="button"
                onClick={() => onOpenInfoPage(`SearLok on ${soc.label}`)}
                aria-label={soc.label}
                title={soc.label}
                className="w-8 h-8 rounded-[6px] border border-[var(--ng-ft-rule)] bg-[var(--ng-card)] text-[var(--ng-sub)] hover:text-[var(--ng-brand)] hover:border-[var(--ng-brand)]/45 inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                  <path d={soc.path} />
                </svg>
              </button>
            ))}
          </div>
        </div>

        <nav aria-label="Site" className="flex flex-wrap justify-center items-center gap-x-3 gap-y-1 mb-1">
          {SITE_LINKS.map((link, idx) => (
            <React.Fragment key={link}>
              {idx > 0 && (
                <span aria-hidden="true" className="text-[13px] opacity-40">
                  |
                </span>
              )}
              <button
                type="button"
                onClick={() => {
                  if (link === "Browser" && onOpenBrowser) {
                    onOpenBrowser();
                  } else if (link === "Developers" && onOpenDevelopers) {
                    onOpenDevelopers();
                  } else {
                    onOpenInfoPage(link);
                  }
                }}
                className="py-1 px-0.5 text-[13px] font-medium text-[var(--ng-sub)] hover:text-[var(--ng-ink-strong)] transition-colors cursor-pointer whitespace-nowrap"
              >
                {link}
              </button>
            </React.Fragment>
          ))}
        </nav>

        <nav aria-label="Policies" className="flex flex-wrap justify-center items-center gap-x-3 gap-y-1 mb-1">
          {POLICY_LINKS.map((link, idx) => (
            <React.Fragment key={link}>
              {idx > 0 && (
                <span aria-hidden="true" className="text-[13px] opacity-40">
                  |
                </span>
              )}
              <button
                type="button"
                onClick={() => onOpenInfoPage(link)}
                className="py-1 px-0.5 text-[13px] font-medium text-[var(--ng-sub)] hover:text-[var(--ng-ink-strong)] transition-colors cursor-pointer whitespace-nowrap"
              >
                {link}
              </button>
            </React.Fragment>
          ))}
        </nav>

        <div className="mt-5 text-center">
          <div className="w-[550px] max-w-[60%] md:max-w-full h-px bg-[var(--ng-ft-rule)] mx-auto mb-3" />
          <p className="text-xs text-[var(--ng-sub)]">
            &copy; 2026 SearLok. All rights reserved.{" "}
            <span aria-hidden="true">&middot;</span>{" "}
            <span className="whitespace-nowrap">
              {lang === "ne" ? cal.bsFullNe : cal.bsFull}
            </span>
          </p>
        </div>

        <div className="mt-4 flex justify-center opacity-75 hover:opacity-100 transition-opacity">
          <NiguroLogo size="sm" />
        </div>
      </div>
    </footer>
  );
};
