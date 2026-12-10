import React from "react";

export const SEARLOK_LOGO_SRC =
  "/assets/aistudio/ChatGPT_Image_Dec_10__2026__06_48_20_PM_960b3efe.webp";

export const PUNTE_LOGO_SRC =
  "/assets/aistudio/Cheerful_Panda_Badge_with_Red_Scarf_3aff075a.png";

interface LogoProps {
  size?: "sm" | "lg";
  className?: string;
}

export const NiguroLogo: React.FC<LogoProps> = ({ size = "sm", className = "" }) => {
  const isLg = size === "lg";
  return (
    <span
      className={`inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0 ${className}`}
      aria-label="SearLok"
    >
      <img
        src={SEARLOK_LOGO_SRC}
        alt="SearLok logo"
        referrerPolicy="no-referrer"
        className={`${
          isLg ? "w-14 h-14 sm:w-[62px] sm:h-[62px]" : "w-7 h-7"
        } rounded-full object-cover bg-white p-[1px] shrink-0 shadow-xs`}
      />
      <span
        className={`font-ng-head font-bold tracking-tight ${
          isLg
            ? "text-[42px] sm:text-[52px] leading-none"
            : "text-[22px] leading-none"
        } text-[var(--ng-ink-strong)]`}
      >
        Sear<span className="text-[var(--ng-brand)]">Lok</span>
      </span>
    </span>
  );
};

export const NepalFlagIcon: React.FC<{ className?: string }> = ({
  className = "w-3.5 h-4",
}) => (
  <svg viewBox="0 0 20 24" className={className} aria-hidden="true">
    <path d="M2 1L18 10H8L18 22H2Z" fill="#dc143c" />
    <path
      d="M2 1L18 10H8L18 22H2Z"
      fill="none"
      stroke="#003893"
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
    <circle cx="7" cy="16.5" r="2.2" fill="#ffffff" />
    <path d="M5.2 7.5a2.3 2.3 0 0 0 3.6 0 1.9 1.9 0 0 1-3.6 0z" fill="#ffffff" />
  </svg>
);
