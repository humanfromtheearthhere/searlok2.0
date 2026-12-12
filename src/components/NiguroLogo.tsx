import React from "react";

export const SEARLOK_LOGO_SRC = "/assets/fast/searlok-logo.webp";

export const PUNTE_LOGO_SRC = "/assets/fast/punte-panda.webp";

export const PUNTE_AI_LOGO_SRC = "/assets/fast/punte-ai-logo.webp";

export const PUNTE_SPARKLE_ANIM_SRC =
  "/assets/aistudio/16-Panel_Sparkle_Logo_Animation_Storyboard__0.75x__1eb751d6.gif";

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
        loading="eager"
        decoding="sync"
        fetchPriority="high"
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
