import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  Clock,
  Compass,
  Cpu,
  Globe,
  Layers,
  Menu,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { SEARLOK_LOGO_SRC, NiguroLogo } from "./NiguroLogo";
import {
  NepalBottomTemples,
  NepalFixedBottomRibbon,
} from "./NepalHeritageArt";
import { useLiveNepalCalendar } from "../utils/nepaliCalendar";
import { LangCode } from "../data/niguroData";
import { CorporateInfoModal, CorporateDocKey } from "./CorporateInfoModal";
import { NlmBenchmarkArena } from "./NlmBenchmarkArena";

import heroAuroraImg from "../assets/images/searlok_hero_aurora_1798362150491.jpg";
import browserPrismImg from "../assets/images/searlok_browser_prism_1798362149425.jpg";
import nlmCoreImg from "../assets/images/searlok_nlm_core_1798362149426.jpg";
import nepalFlagshipLabImg from "../assets/images/searlok_nepal_flagship_lab_1798363013951.jpg";

export const BROWSER_SUBDOMAIN_URL = "https://browser.searlok.xyz";
export const JODAU_URL = "https://jodau.xyz";
export const NLM_CHAT_URL = "https://nlm.searlok.xyz";
export const NLM_AGENT_URL = "https://agent.nlm.searlok.xyz";
export const NLM_AGENT_SHORT_URL = "https://agent.searlok.xyz";
export const JODAU_LOGO_SRC = "/assets/fast/jodau-mark.png";
export const NLM_LOGO_SRC = "/assets/fast/nlm-logo.png";
export const NLM_AGENT_LOGO_SRC = "/assets/fast/nlm-agent-logo.png";

interface CompanyHomePageProps {
  lang: LangCode;
  onToggleLang: () => void;
  onOpenDevelopers: () => void;
}

type NavDropdownId = "products" | "lang" | null;

const COPY: Record<
  LangCode,
  {
    navProducts: string;
    navIntelligence: string;
    navBenchmarks: string;
    navCompany: string;
    navLegal: string;
    heroTitle: string;
    heroSub: string;
    heroCta: string;
    heroChatCta: string;
    productsTitle: string;
    productsSub: string;
    browserDesc: string;
    jodauDesc: string;
    nlmDesc: string;
    agentDesc: string;
    workspaceDesc: string;
    comingSoonLabel: string;
    intelEyebrow: string;
    intelTitle: string;
    intelBody: string;
    aboutEyebrow: string;
    aboutTitle: string;
    aboutBody: string;
    p1Title: string;
    p1Body: string;
    p2Title: string;
    p2Body: string;
    p3Title: string;
    p3Body: string;
    updatesTitle: string;
    updatesSub: string;
  }
> = {
  en: {
    navProducts: "Products",
    navIntelligence: "Intelligence",
    navBenchmarks: "Benchmarks",
    navCompany: "About",
    navLegal: "Privacy & Legal",
    heroTitle: "Introducing NLM1",
    heroSub:
      "A 4-model fusion reasoning architecture ranked #1 across December 2026 frontier benchmarks — engineered in Nepal for the world.",
    heroCta: "Explore NLM1",
    heroChatCta: "Chat with NLM",
    productsTitle: "Products",
    productsSub:
      "Independent systems built for web discovery, online communities, and verifiable artificial intelligence.",
    browserDesc:
      "A fast web browser and discovery engine engineered for clarity across the open internet.",
    jodauDesc:
      "An independent social media platform connecting people, creators, and communities worldwide.",
    nlmDesc:
      "SEARLOK's flagship 4-model fusion AI chat workspace calibrated for fast, accurate answers.",
    agentDesc:
      "Workspace AI assistant with Gmail, Google Drive, Google Calendar, and productivity automation.",
    workspaceDesc:
      "Dedicated NLM environment currently in development.",
    comingSoonLabel: "Upcoming · Coming soon",
    intelEyebrow: "Research & Intelligence",
    intelTitle: "Frontier reasoning verified against leading AI models.",
    intelBody:
      "NLM1 Ultimate and NLM1 pair adaptive 4-model fusion routing with zero-tolerance verification gates across mathematics, logic, JavaScript systems, and strict JSON synthesis — ranking ahead of Claude Opus 5.6, GPT-5.6 Sol, Gemini 4 Neon, and DeepSeek-V4.1.",
    aboutEyebrow: "SEARLOK Global",
    aboutTitle: "Built in Nepal. Made for the World.",
    aboutBody:
      "Founded in Kathmandu with an uncompromising engineering standard, SEARLOK designs web discovery browsers, independent social platforms, and frontier artificial intelligence trusted across borders.",
    p1Title: "Clarity at scale",
    p1Body:
      "Interfaces and search infrastructure crafted to eliminate noise and route directly to verified answers.",
    p2Title: "Deterministic verification",
    p2Body:
      "Cross-model validation gates ensuring factual accuracy, code correctness, and strict structural integrity.",
    p3Title: "Built for endurance",
    p3Body:
      "Independent research and product engineering built in Nepal for developers, researchers, and everyday users globally.",
    updatesTitle: "Roadmap & Releases",
    updatesSub:
      "Live platforms across the SEARLOK ecosystem alongside upcoming NLM releases.",
  },
  ne: {
    navProducts: "उत्पादनहरू",
    navIntelligence: "इन्टेलिजेन्स",
    navBenchmarks: "बेन्चमार्क",
    navCompany: "परिचय",
    navLegal: "गोपनीयता र नियम",
    heroTitle: "NLM1 प्रस्तुत गर्दै",
    heroSub:
      "डिसेम्बर २०२६ को प्रमुख एआई बेन्चमार्कमा #१ स्थान हासिल गर्न सफल ४-मोडेल फ्युजन प्रणाली — नेपालमा निर्मित।",
    heroCta: "NLM1 हेर्नुहोस्",
    heroChatCta: "NLM सँग कुरा गर्नुहोस्",
    productsTitle: "उत्पादनहरू",
    productsSub:
      "वेब खोज, सामाजिक सञ्जाल र प्रमाणित आर्टिफिसियल इन्टेलिजेन्सका लागि स्वतन्त्र सफ्टवेयर प्रणालीहरू।",
    browserDesc:
      "खुला इन्टरनेटमा छिटो र स्पष्ट खोज अनुभवका लागि निर्मित स्वतन्त्र वेब ब्राउजर।",
    jodauDesc:
      "प्रयोगकर्ता र समुदायहरूलाई विश्वभर जोड्न निर्मित स्वतन्त्र सामाजिक सञ्जाल प्लेटफर्म।",
    nlmDesc:
      "सटीक तर्क र प्रमाणित नतिजाका लागि SEARLOK को प्रमुख ४-मोडेल फ्युजन एआई च्याट प्रणाली।",
    agentDesc:
      "Gmail, Google Drive र Google Calendar सँग जोडिएको स्मार्ट कार्यक्षेत्र एआई एजेन्ट।",
    workspaceDesc:
      "हाल विकासको क्रममा रहेको आगामी NLM कार्यक्षेत्र।",
    comingSoonLabel: "आगामी · चाँडै आउँदैछ",
    intelEyebrow: "अनुसन्धान र इन्टेलिजेन्स",
    intelTitle: "विश्वका शीर्ष एआई मोडेलहरूमाझ प्रमाणित सटीकता।",
    intelBody:
      "NLM1 Ultimate र NLM1 ले गणित, तर्क, सफ्टवेयर इन्जिनियरिङ र स्ट्रिक्ट JSON मा Claude Opus 5.6, GPT-5.6 Sol, Gemini 4 Neon र DeepSeek-V4.1 लाई पछि पार्दै शीर्ष स्थान हासिल गरेका छन्।",
    aboutEyebrow: "SEARLOK ग्लोबल",
    aboutTitle: "नेपालमा निर्मित। विश्वका लागि तयार।",
    aboutBody:
      "काठमाडौँबाट विश्वव्यापी दृष्टिकोणका साथ स्थापना भएको SEARLOK ले स्वतन्त्र वेब ब्राउजर, सामाजिक सञ्जाल र भरपर्दो एआई प्रविधि निर्माण गर्दछ।",
    p1Title: "व्यापक स्पष्टता",
    p1Body:
      "खोज र एआई प्रणालीमा जटिलता हटाई सिधै सटीक उत्तर प्रदान गर्ने डिजाइन।",
    p2Title: "प्रमाणित सटीकता",
    p2Body:
      "कोड र संरचनात्मक उत्तरमा त्रुटिरहित नतिजाका लागि क्रस-मोडेल प्रमाणीकरण।",
    p3Title: "दीर्घकालीन निर्माण",
    p3Body:
      "नेपालबाट विश्वभरका प्रयोगकर्ता र विकासकर्ताहरूका लागि उच्चस्तरीय प्रविधि निर्माण।",
    updatesTitle: "रोडम्याप र अपडेटहरू",
    updatesSub:
      "SEARLOK का सक्रिय प्लेटफर्महरू र आगामी NLM सार्वजनिक रिलीजहरू।",
  },
};

export const CompanyHomePage: React.FC<CompanyHomePageProps> = ({
  lang,
  onToggleLang,
  onOpenDevelopers,
}) => {
  const c = COPY[lang];
  const cal = useLiveNepalCalendar();
  const [openMenu, setOpenMenu] = useState<NavDropdownId>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeDoc, setActiveDoc] = useState<CorporateDocKey>(null);

  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const scrollToSection = (id: string) => {
    setOpenMenu(null);
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const toggleMenu = (id: NavDropdownId) => {
    setOpenMenu((prev) => (prev === id ? null : id));
  };

  return (
    <div className="sl-corp min-h-dvh flex flex-col bg-white text-[#0D0D0D] antialiased selection:bg-[#EA580C] selection:text-white">
      {/* Minimal OpenAI-style 58px White Header */}
      <header
        ref={headerRef}
        className="sticky top-0 z-40 h-[58px] bg-white/92 backdrop-blur-md border-b border-[#EDEDEE]"
      >
        <div className="max-w-[1280px] h-full mx-auto px-4 sm:px-8 flex items-center justify-between gap-6">
          {/* Zone 1: Brand Logo & Wordmark */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
              setOpenMenu(null);
            }}
            className="inline-flex items-center gap-2.5 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0D0D0D] rounded-md py-1"
            aria-label="SEARLOK Home"
          >
            <img
              src={SEARLOK_LOGO_SRC}
              alt="SEARLOK official emblem"
              loading="eager"
              decoding="sync"
              className="w-6 h-6 rounded-full object-contain shrink-0"
            />
            <span className="text-[17px] font-extrabold tracking-[-0.025em] text-[#0D0D0D] whitespace-nowrap">
              SEAR<span className="text-[#D71920]">LOK</span>
            </span>
          </a>

          {/* Zone 2: Clean Editorial Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 lg:gap-8"
          >
            {/* Products Dropdown */}
            <div className="relative">
              <button
                type="button"
                aria-expanded={openMenu === "products"}
                onClick={() => toggleMenu("products")}
                className="text-[13.5px] font-medium text-[#0D0D0D] hover:text-[#6E6E80] inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>{c.navProducts}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#6E6E80] transition-transform duration-200 ${
                    openMenu === "products" ? "rotate-180" : ""
                  }`}
                  strokeWidth={1.75}
                />
              </button>

              <AnimatePresence>
                {openMenu === "products" && (
                  <motion.div
                    role="menu"
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.98 }}
                    transition={{ duration: 0.16, ease: "easeOut" }}
                    className="absolute left-0 top-[calc(100%+14px)] w-[300px] rounded-2xl bg-white border border-[#E5E5E7] shadow-[0_20px_50px_-18px_rgba(0,0,0,0.16)] p-2 z-50"
                  >
                    <a
                      role="menuitem"
                      href={BROWSER_SUBDOMAIN_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setOpenMenu(null)}
                      className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl hover:bg-[#F7F7F8] transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={SEARLOK_LOGO_SRC}
                          alt="SEARLOK Browser"
                          className="w-7 h-7 rounded-full object-contain shrink-0 border border-[#EDEDEE] bg-white p-0.5"
                        />
                        <div className="min-w-0">
                          <div className="text-[13.5px] font-medium text-[#0D0D0D]">
                            1. SEARLOK Browser
                          </div>
                          <div className="text-[12px] text-[#6E6E80]">
                            browser.searlok.xyz
                          </div>
                        </div>
                      </div>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#6E6E80] shrink-0" strokeWidth={1.75} />
                    </a>

                    <a
                      role="menuitem"
                      href={JODAU_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setOpenMenu(null)}
                      className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl hover:bg-[#F7F7F8] transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={JODAU_LOGO_SRC}
                          alt="JODAU"
                          className="w-7 h-7 rounded-full object-contain shrink-0 border border-[#EDEDEE] bg-white p-0.5"
                        />
                        <div className="min-w-0">
                          <div className="text-[13.5px] font-medium text-[#0D0D0D]">
                            2. JODAU Social
                          </div>
                          <div className="text-[12px] text-[#6E6E80]">
                            jodau.xyz
                          </div>
                        </div>
                      </div>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#6E6E80] shrink-0" strokeWidth={1.75} />
                    </a>

                    <a
                      role="menuitem"
                      href={NLM_CHAT_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setOpenMenu(null)}
                      className="w-full text-left flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl hover:bg-[#F7F7F8] transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={NLM_LOGO_SRC}
                          alt="NLM"
                          className="w-7 h-7 rounded-full object-contain shrink-0 border border-[#EDEDEE] bg-white p-0.5"
                        />
                        <div className="min-w-0">
                          <div className="text-[13.5px] font-medium text-[#0D0D0D]">
                            3. NLM
                          </div>
                          <div className="text-[12px] text-[#6E6E80]">
                            nlm.searlok.xyz
                          </div>
                        </div>
                      </div>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#6E6E80] shrink-0" strokeWidth={1.75} />
                    </a>

                    <a
                      role="menuitem"
                      href={NLM_AGENT_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setOpenMenu(null)}
                      className="w-full text-left flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl hover:bg-[#F7F7F8] transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={NLM_AGENT_LOGO_SRC}
                          alt="NLM Agent"
                          className="w-7 h-7 rounded-full object-contain shrink-0 border border-[#EDEDEE] bg-white p-0.5"
                        />
                        <div className="min-w-0">
                          <div className="text-[13.5px] font-medium text-[#0D0D0D]">
                            4. NLM Agent
                          </div>
                          <div className="text-[12px] text-[#6E6E80]">
                            agent.nlm.searlok.xyz
                          </div>
                        </div>
                      </div>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#6E6E80] shrink-0" strokeWidth={1.75} />
                    </a>

                    <button
                      role="menuitem"
                      type="button"
                      onClick={() => scrollToSection("roadmap")}
                      className="w-full text-left flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl hover:bg-[#F7F7F8] transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-7 h-7 rounded-full bg-[#FFF7ED] border border-[#EA580C]/25 text-[#EA580C] grid place-items-center shrink-0">
                          <Layers className="w-3.5 h-3.5" strokeWidth={1.75} />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[13.5px] font-medium text-[#0D0D0D]">
                            5. NLM Workspace
                          </div>
                          <div className="text-[11.5px] text-[#EA580C] font-medium">
                            {c.comingSoonLabel}
                          </div>
                        </div>
                      </div>
                      <Clock className="w-3.5 h-3.5 text-[#EA580C] shrink-0" strokeWidth={1.75} />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              type="button"
              onClick={() => scrollToSection("intelligence")}
              className="text-[13.5px] font-medium text-[#0D0D0D] hover:text-[#6E6E80] transition-colors cursor-pointer whitespace-nowrap"
            >
              {c.navIntelligence}
            </button>

            <button
              type="button"
              onClick={() => scrollToSection("benchmarks")}
              className="text-[13.5px] font-medium text-[#0D0D0D] hover:text-[#6E6E80] transition-colors cursor-pointer whitespace-nowrap"
            >
              {c.navBenchmarks}
            </button>

            <button
              type="button"
              onClick={() => scrollToSection("company")}
              className="text-[13.5px] font-medium text-[#0D0D0D] hover:text-[#6E6E80] transition-colors cursor-pointer whitespace-nowrap"
            >
              {c.navCompany}
            </button>

            <button
              type="button"
              onClick={() => setActiveDoc("privacy")}
              className="text-[13.5px] font-medium text-[#0D0D0D] hover:text-[#6E6E80] transition-colors cursor-pointer whitespace-nowrap"
            >
              {c.navLegal}
            </button>
          </nav>

          {/* Zone 3: Language Switcher + Primary Action */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="relative">
              <button
                type="button"
                aria-expanded={openMenu === "lang"}
                aria-label="Select language"
                onClick={() => toggleMenu("lang")}
                className="h-8 px-2.5 rounded-lg text-[12.5px] font-medium text-[#0D0D0D] hover:bg-[#F7F7F8] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Globe className="w-3.5 h-3.5 text-[#6E6E80]" strokeWidth={1.75} />
                <span>{lang === "en" ? "EN" : "NE"}</span>
              </button>

              <AnimatePresence>
                {openMenu === "lang" && (
                  <motion.div
                    role="menu"
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.98 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 top-[calc(100%+10px)] w-[136px] rounded-xl bg-white border border-[#E5E5E7] shadow-[0_16px_40px_-16px_rgba(0,0,0,0.14)] p-1.5 z-50"
                  >
                    <button
                      role="menuitem"
                      type="button"
                      onClick={() => {
                        if (lang !== "en") onToggleLang();
                        setOpenMenu(null);
                      }}
                      className={`w-full text-left px-3 py-1.5 rounded-lg text-[13px] transition-colors cursor-pointer flex items-center justify-between ${
                        lang === "en"
                          ? "bg-[#F7F7F8] font-semibold text-[#0D0D0D]"
                          : "text-[#6E6E80] hover:bg-[#F7F7F8]"
                      }`}
                    >
                      <span>English</span>
                      <span className="text-[11px]">EN</span>
                    </button>
                    <button
                      role="menuitem"
                      type="button"
                      onClick={() => {
                        if (lang !== "ne") onToggleLang();
                        setOpenMenu(null);
                      }}
                      className={`w-full text-left px-3 py-1.5 rounded-lg text-[13px] transition-colors cursor-pointer flex items-center justify-between ${
                        lang === "ne"
                          ? "bg-[#F7F7F8] font-semibold text-[#0D0D0D]"
                          : "text-[#6E6E80] hover:bg-[#F7F7F8]"
                      }`}
                    >
                      <span>नेपाली</span>
                      <span className="text-[11px]">NE</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <a
              href={BROWSER_SUBDOMAIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 h-8 px-4 rounded-full bg-[#0D0D0D] hover:bg-[#27272A] text-white text-[12.5px] font-medium transition-colors whitespace-nowrap"
            >
              <span>Browser</span>
              <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
            </a>

            <button
              type="button"
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              onClick={() => {
                setMobileOpen((v) => !v);
                setOpenMenu(null);
              }}
              className="md:hidden w-8 h-8 rounded-lg hover:bg-[#F7F7F8] text-[#0D0D0D] grid place-items-center transition-colors cursor-pointer"
            >
              {mobileOpen ? (
                <X className="w-4 h-4" strokeWidth={1.75} />
              ) : (
                <Menu className="w-4 h-4" strokeWidth={1.75} />
              )}
            </button>
          </div>
        </div>

        {/* Animated Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="md:hidden overflow-hidden bg-white border-b border-[#E5E5E7] px-4 py-4 space-y-2.5 shadow-lg"
            >
              <a
                href={BROWSER_SUBDOMAIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between py-2 text-[14px] font-medium text-[#0D0D0D]"
              >
                <span>SEARLOK Browser</span>
                <ArrowUpRight className="w-4 h-4 text-[#6E6E80]" strokeWidth={1.75} />
              </a>
              <a
                href={JODAU_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between py-2 text-[14px] font-medium text-[#0D0D0D]"
              >
                <span>JODAU</span>
                <ArrowUpRight className="w-4 h-4 text-[#6E6E80]" strokeWidth={1.75} />
              </a>
              <a
                href={NLM_CHAT_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between py-2 text-[14px] font-medium text-[#0D0D0D]"
              >
                <span>NLM Chat</span>
                <ArrowUpRight className="w-4 h-4 text-[#6E6E80]" strokeWidth={1.75} />
              </a>
              <a
                href={NLM_AGENT_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between py-2 text-[14px] font-medium text-[#0D0D0D]"
              >
                <span>NLM Agent</span>
                <ArrowUpRight className="w-4 h-4 text-[#6E6E80]" strokeWidth={1.75} />
              </a>
              <button
                type="button"
                onClick={() => scrollToSection("benchmarks")}
                className="w-full text-left py-2 text-[14px] font-medium text-[#0D0D0D] cursor-pointer"
              >
                {c.navBenchmarks}
              </button>
              <button
                type="button"
                onClick={() => scrollToSection("company")}
                className="w-full text-left py-2 text-[14px] font-medium text-[#0D0D0D] cursor-pointer"
              >
                {c.navCompany}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setActiveDoc("privacy");
                }}
                className="w-full text-left py-2 text-[14px] font-medium text-[#0D0D0D] cursor-pointer"
              >
                {c.navLegal}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="relative flex-1">
        {/* HERO — OpenAI o1-style Framed Studio Light Canvas */}
        <section className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-8 pt-6 pb-16 sm:pb-24">
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="relative overflow-hidden rounded-2xl min-h-[470px] sm:min-h-[540px] lg:min-h-[590px] flex items-center justify-center text-center px-6 py-16"
            style={{
              background:
                "linear-gradient(135deg, #2B1004 0%, #9A3412 48%, #EA580C 100%)",
            }}
          >
            <motion.img
              src={heroAuroraImg}
              alt="Luminous warm amber and ivory refraction artwork for SEARLOK NLM1"
              referrerPolicy="no-referrer"
              initial={{ scale: 1.06 }}
              animate={{ scale: 1 }}
              transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 w-full h-full object-cover select-none"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/38 to-black/52"
            />

            <div className="relative z-10 max-w-[680px] mx-auto">
              <motion.h1
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.12 }}
                className="font-extrabold tracking-[-0.035em] text-white [text-wrap:balance]"
                style={{
                  fontSize: "clamp(2.55rem, 5.5vw, 4.25rem)",
                  lineHeight: 1.05,
                }}
              >
                {c.heroTitle}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.22 }}
                className="mt-4 text-[16px] sm:text-[18.5px] leading-[1.55] text-white/92 max-w-[560px] mx-auto font-normal"
              >
                {c.heroSub}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.32 }}
                className="mt-8 flex flex-wrap items-center justify-center gap-3"
              >
                <a
                  href={NLM_CHAT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-11 px-7 rounded-full bg-white hover:bg-[#F4F4F5] text-[#0D0D0D] text-[14px] font-medium inline-flex items-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] whitespace-nowrap shadow-sm"
                >
                  <span>{c.heroChatCta}</span>
                  <ArrowUpRight className="w-4 h-4" strokeWidth={1.75} />
                </a>
                <button
                  type="button"
                  onClick={() => scrollToSection("benchmarks")}
                  className="h-11 px-6 rounded-full border border-white/40 bg-black/20 hover:bg-black/35 text-white text-[14px] font-medium inline-flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap backdrop-blur-sm"
                >
                  <span>{c.heroCta}</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                </button>
              </motion.div>
            </div>
          </motion.div>
        </section>

        {/* PRODUCTS GALLERY — Exact Requested Order:
            1. SEARLOK Browser (official logo)
            2. JODAU (official logo)
            3. NLM (flagship AI)
            4. NLM Workspace (Upcoming · Coming soon) */}
        <section id="products" className="max-w-[1280px] mx-auto px-4 sm:px-8 py-12 sm:py-16">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#EDEDEE]"
          >
            <h2 className="text-[28px] sm:text-[36px] font-semibold tracking-[-0.03em] text-[#0D0D0D]">
              {c.productsTitle}
            </h2>
            <p className="text-[14.5px] text-[#6E6E80] max-w-[440px]">
              {c.productsSub}
            </p>
          </motion.div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-7 gap-y-12">
            {/* 1: SEARLOK Browser — Official Logo */}
            <motion.a
              href={BROWSER_SUBDOMAIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: 0 }}
              className="group block"
            >
              <div
                className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#EDEDEE] bg-[#F7F7F8]"
                style={{
                  background: "linear-gradient(145deg, #F8F8FA 0%, #ECECEF 100%)",
                }}
              >
                <img
                  src={browserPrismImg}
                  alt="SEARLOK Browser architectural backdrop"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover opacity-80 transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
                <div className="relative z-10 w-full h-full flex items-center justify-center bg-white/15 backdrop-blur-[2px]">
                  <div className="w-20 h-20 rounded-2xl bg-white shadow-[0_14px_34px_-10px_rgba(0,0,0,0.22)] border border-white/80 p-3 flex items-center justify-center transition-transform duration-500 group-hover:scale-105">
                    <img
                      src={SEARLOK_LOGO_SRC}
                      alt="SEARLOK Browser official logo"
                      referrerPolicy="no-referrer"
                      className="w-full h-full rounded-full object-contain"
                    />
                  </div>
                </div>
              </div>
              <h3 className="mt-4 text-[18px] font-semibold tracking-[-0.015em] text-[#0D0D0D] group-hover:text-[#D71920] transition-colors">
                SEARLOK Browser
              </h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#6E6E80]">
                {c.browserDesc}
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-[13.5px] font-medium text-[#0D0D0D] group-hover:text-[#D71920] transition-colors">
                <span>browser.searlok.xyz</span>
                <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" strokeWidth={1.75} />
              </span>
            </motion.a>

            {/* 2: JODAU Social Media — Official Emblem */}
            <motion.a
              href={JODAU_URL}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: 0.06 }}
              className="group block"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#EDEDEE] bg-[#F5F5F7] flex items-center justify-center">
                <div
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    background:
                      "radial-gradient(circle at 50% 42%, #FFFFFF 0%, #EEEEF2 100%)",
                  }}
                />
                <div className="relative z-10 w-24 h-24 rounded-2xl bg-white shadow-[0_14px_34px_-12px_rgba(0,0,0,0.14)] border border-[#E8E8EC] p-4 flex items-center justify-center transition-transform duration-500 group-hover:scale-105">
                  <img
                    src={JODAU_LOGO_SRC}
                    alt="JODAU official social media logo"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>
              <h3 className="mt-4 text-[18px] font-semibold tracking-[-0.015em] text-[#0D0D0D] group-hover:text-[#EA580C] transition-colors">
                JODAU
              </h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#6E6E80]">
                {c.jodauDesc}
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-[13.5px] font-medium text-[#0D0D0D] group-hover:text-[#EA580C] transition-colors">
                <span>jodau.xyz</span>
                <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" strokeWidth={1.75} />
              </span>
            </motion.a>

            {/* 3: NLM — Official Logo */}
            <motion.a
              href={NLM_CHAT_URL}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: 0.12 }}
              className="group block text-left"
            >
              <div
                className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#222225] bg-[#0D0D0D]"
                style={{
                  background: "linear-gradient(145deg, #0D0D0D 0%, #27150C 100%)",
                }}
              >
                <img
                  src={nlmCoreImg}
                  alt="Obsidian rings illuminated by orange horizon representing NLM intelligence"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover opacity-85 transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
                <div className="relative z-10 w-full h-full flex items-center justify-center bg-black/10">
                  <div className="w-20 h-20 rounded-2xl bg-white shadow-[0_14px_34px_-10px_rgba(0,0,0,0.4)] border border-white/90 p-3 flex items-center justify-center transition-transform duration-500 group-hover:scale-105">
                    <img
                      src={NLM_LOGO_SRC}
                      alt="NLM official logo"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain"
                    />
                  </div>
                </div>
              </div>
              <h3 className="mt-4 text-[18px] font-semibold tracking-[-0.015em] text-[#0D0D0D] group-hover:text-[#EA580C] transition-colors">
                NLM
              </h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#6E6E80]">
                {c.nlmDesc}
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-[13.5px] font-medium text-[#0D0D0D] group-hover:text-[#EA580C] transition-colors">
                <span>nlm.searlok.xyz</span>
                <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" strokeWidth={1.75} />
              </span>
            </motion.a>

            {/* 4: NLM Agent — Official Logo */}
            <motion.a
              href={NLM_AGENT_URL}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: 0.18 }}
              className="group block text-left"
            >
              <div
                className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#EDEDEE] bg-[#F4F4F6] flex items-center justify-center"
                style={{
                  background:
                    "radial-gradient(circle at 50% 38%, #FFFFFF 0%, #E8E8EC 100%)",
                }}
              >
                <div className="relative z-10 w-24 h-24 rounded-2xl bg-white shadow-[0_14px_34px_-12px_rgba(0,0,0,0.16)] border border-[#E4E4E8] p-4 flex items-center justify-center transition-transform duration-500 group-hover:scale-105">
                  <img
                    src={NLM_AGENT_LOGO_SRC}
                    alt="NLM Agent official logo"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>
              <h3 className="mt-4 text-[18px] font-semibold tracking-[-0.015em] text-[#0D0D0D] group-hover:text-[#EA580C] transition-colors">
                NLM Agent
              </h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#6E6E80]">
                {c.agentDesc}
              </p>
              <span className="mt-3 inline-flex items-center gap-1 text-[13.5px] font-medium text-[#0D0D0D] group-hover:text-[#EA580C] transition-colors">
                <span>agent.nlm.searlok.xyz</span>
                <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" strokeWidth={1.75} />
              </span>
            </motion.a>
          </div>

          {/* Upcoming NLM Workspace Hairline Notice */}
          <div className="mt-12 pt-6 border-t border-[#EDEDEE] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#FFF7ED] border border-[#EA580C]/20 text-[#EA580C] grid place-items-center shrink-0">
                <Layers className="w-4 h-4" strokeWidth={1.75} />
              </div>
              <div>
                <div className="text-[15px] font-semibold text-[#0D0D0D]">
                  NLM Workspace
                </div>
                <div className="text-[13px] text-[#6E6E80]">{c.workspaceDesc}</div>
              </div>
            </div>
            <span className="text-[13px] font-medium text-[#EA580C] inline-flex items-center gap-1.5 whitespace-nowrap">
              <Clock className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>{c.comingSoonLabel}</span>
            </span>
          </div>
        </section>

        {/* INTELLIGENCE & VERIFIED FRONTIER BENCHMARK LEADERBOARD */}
        <section
          id="intelligence"
          className="max-w-[1280px] mx-auto px-4 sm:px-8 py-16 sm:py-24"
        >
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 mb-12"
          >
            <div className="lg:col-span-5">
              <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#EA580C]">
                {c.intelEyebrow}
              </p>
              <h2 className="mt-2.5 text-[28px] sm:text-[38px] font-semibold tracking-[-0.03em] leading-[1.12] text-[#0D0D0D] [text-wrap:balance]">
                {c.intelTitle}
              </h2>
            </div>
            <div className="lg:col-span-7 flex flex-col justify-end">
              <p className="text-[15.5px] leading-[1.68] text-[#52525B]">
                {c.intelBody}
              </p>
            </div>
          </motion.div>

          <div id="benchmarks">
            <NlmBenchmarkArena />
          </div>
        </section>

        {/* BUILT IN NEPAL. MADE FOR THE WORLD. — Flagship Studio Section */}
        <section id="company" className="bg-[#0A0A0A] text-white py-20 sm:py-28">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-end mb-12"
            >
              <div className="lg:col-span-6">
                <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#EA580C]">
                  {c.aboutEyebrow}
                </p>
                <h2 className="mt-3 text-[32px] sm:text-[42px] font-semibold tracking-[-0.03em] leading-[1.1] text-white [text-wrap:balance]">
                  {c.aboutTitle}
                </h2>
              </div>
              <div className="lg:col-span-6">
                <p className="text-[16px] leading-[1.68] text-[#A1A1AA]">
                  {c.aboutBody}
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="aspect-[16/9] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#141416]"
              style={{
                background: "linear-gradient(145deg, #141416 0%, #27272A 100%)",
              }}
            >
              <img
                src={nepalFlagshipLabImg}
                alt="SEARLOK minimalist engineering studio in Kathmandu overlooking Himalayan mountain silhouettes at dusk"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </motion.div>

            <div className="mt-14 pt-10 border-t border-white/12 grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4 }}
              >
                <div className="w-9 h-9 rounded-lg bg-white/6 border border-white/10 text-[#FB923C] grid place-items-center mb-4">
                  <Compass className="w-4 h-4" strokeWidth={1.75} />
                </div>
                <h3 className="text-[16.5px] font-semibold text-white">
                  {c.p1Title}
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[#A1A1AA]">
                  {c.p1Body}
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: 0.08 }}
              >
                <div className="w-9 h-9 rounded-lg bg-white/6 border border-white/10 text-[#FB923C] grid place-items-center mb-4">
                  <ShieldCheck className="w-4 h-4" strokeWidth={1.75} />
                </div>
                <h3 className="text-[16.5px] font-semibold text-white">
                  {c.p2Title}
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[#A1A1AA]">
                  {c.p2Body}
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: 0.16 }}
              >
                <div className="w-9 h-9 rounded-lg bg-white/6 border border-white/10 text-[#FB923C] grid place-items-center mb-4">
                  <Cpu className="w-4 h-4" strokeWidth={1.75} />
                </div>
                <h3 className="text-[16.5px] font-semibold text-white">
                  {c.p3Title}
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[#A1A1AA]">
                  {c.p3Body}
                </p>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ANIMATED ROADMAP & ECOSYSTEM RELEASES SECTION */}
        <section
          id="roadmap"
          className="max-w-[1280px] mx-auto px-4 sm:px-8 py-16 sm:py-24"
        >
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#EDEDEE]"
          >
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#EA580C]">
                Ecosystem &amp; Releases
              </p>
              <h2 className="mt-2 text-[26px] sm:text-[34px] font-semibold tracking-[-0.025em] text-[#0D0D0D]">
                {c.updatesTitle}
              </h2>
              <p className="mt-1 text-[14.5px] text-[#6E6E80]">{c.updatesSub}</p>
            </div>

            <button
              type="button"
              onClick={() => setActiveDoc("updates")}
              className="text-[13.5px] font-medium text-[#0D0D0D] hover:text-[#EA580C] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
            >
              <span>Release archive</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </motion.div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Card 1: Chat with NLM — Live Official Site */}
            <motion.a
              href={NLM_CHAT_URL}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45 }}
              className="group block rounded-2xl border border-[#E5E5E7] bg-white hover:border-[#0D0D0D]/30 p-7 transition-all"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="w-10 h-10 rounded-xl bg-white border border-[#E5E5E7] p-1.5 grid place-items-center">
                  <img
                    src={NLM_LOGO_SRC}
                    alt="NLM official logo"
                    className="w-full h-full object-contain"
                  />
                </div>
                <span className="text-[12px] font-medium text-[#16A34A]">
                  Live Now
                </span>
              </div>
              <h3 className="mt-5 text-[18px] font-semibold tracking-[-0.015em] text-[#0D0D0D] group-hover:text-[#EA580C] transition-colors">
                Chat with NLM
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-[#6E6E80]">
                Direct conversational access on the official NLM web portal.
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-[13px] font-medium text-[#0D0D0D] group-hover:text-[#EA580C] transition-colors">
                <span>nlm.searlok.xyz</span>
                <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
              </span>
            </motion.a>

            {/* Card 2: NLM Agent — Live Official Assistant (Dual Domains) */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: 0.06 }}
              className="rounded-2xl border border-[#E5E5E7] bg-white hover:border-[#0D0D0D]/30 p-7 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-4">
                  <div className="w-10 h-10 rounded-xl bg-white border border-[#E5E5E7] p-1.5 grid place-items-center">
                    <img
                      src={NLM_AGENT_LOGO_SRC}
                      alt="NLM Agent official logo"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <span className="text-[12px] font-medium text-[#16A34A]">
                    Live Now
                  </span>
                </div>
                <h3 className="mt-5 text-[18px] font-semibold tracking-[-0.015em] text-[#0D0D0D]">
                  NLM Agent
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[#6E6E80]">
                  {c.agentDesc}
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-[#EDEDEE] flex flex-wrap items-center gap-5 text-[13px] font-medium">
                <a
                  href={NLM_AGENT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#0D0D0D] hover:text-[#EA580C] inline-flex items-center gap-1 transition-colors"
                >
                  <span>agent.nlm.searlok.xyz</span>
                  <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                </a>
                <a
                  href={NLM_AGENT_SHORT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#0D0D0D] hover:text-[#EA580C] inline-flex items-center gap-1 transition-colors"
                >
                  <span>agent.searlok.xyz</span>
                  <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                </a>
              </div>
            </motion.div>

            {/* Card 3: NLM1 Ultimate System Card */}
            <motion.button
              type="button"
              onClick={() => scrollToSection("benchmarks")}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: 0.12 }}
              className="group text-left rounded-2xl border border-[#E5E5E7] bg-white hover:border-[#0D0D0D]/30 p-7 transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#0D0D0D] text-white grid place-items-center">
                  <Sparkles className="w-4.5 h-4.5" strokeWidth={1.75} />
                </div>
                <span className="font-mono text-[12px] font-medium text-[#6E6E80]">
                  97.8% Frontier Score
                </span>
              </div>
              <h3 className="mt-5 text-[18px] font-semibold tracking-[-0.015em] text-[#0D0D0D] group-hover:text-[#EA580C] transition-colors">
                NLM1 Ultimate System Card
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-[#6E6E80]">
                Ranked #1 across Frontier Composite, Agentic Coding, and Multi-Constraint Stress verification against Claude Opus 5.6, GPT-5.6 Sol, and Gemini 4 Neon.
              </p>
            </motion.button>

            {/* Card 4: Live Platforms (Browser + JODAU) */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.45, delay: 0.18 }}
              className="rounded-2xl border border-[#E5E5E7] bg-white p-7 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center -space-x-2">
                    <img
                      src={SEARLOK_LOGO_SRC}
                      alt="SEARLOK Browser"
                      className="w-9 h-9 rounded-full border-2 border-white bg-white object-contain shadow-xs"
                    />
                    <img
                      src={JODAU_LOGO_SRC}
                      alt="JODAU"
                      className="w-9 h-9 rounded-full border-2 border-white bg-white object-contain shadow-xs"
                    />
                  </div>
                  <span className="text-[12px] font-medium text-[#16A34A]">
                    Available Globally
                  </span>
                </div>
                <h3 className="mt-5 text-[18px] font-semibold tracking-[-0.015em] text-[#0D0D0D]">
                  SEARLOK Browser &amp; JODAU
                </h3>
                <p className="mt-2 text-[14px] leading-relaxed text-[#6E6E80]">
                  Explore the web seamlessly or connect with communities online across our live production platforms.
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-[#EDEDEE] flex flex-wrap items-center gap-5 text-[13px] font-medium">
                <a
                  href={BROWSER_SUBDOMAIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#0D0D0D] hover:text-[#D71920] inline-flex items-center gap-1 transition-colors"
                >
                  <span>browser.searlok.xyz</span>
                  <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                </a>
                <a
                  href={JODAU_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#0D0D0D] hover:text-[#EA580C] inline-flex items-center gap-1 transition-colors"
                >
                  <span>jodau.xyz</span>
                  <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                </a>
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      {/* Traditional Nepalese Temples Horizon (matching browser.searlok.xyz) */}
      <NepalBottomTemples />

      {/* COMPREHENSIVE 4-COLUMN OPENAI-STYLE CORPORATE FOOTER */}
      <footer className="bg-white border-t border-[#EDEDEE] pb-10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-14 sm:py-16">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 lg:gap-12">
            <div>
              <h3 className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#6E6E80]">
                SEARLOK
              </h3>
              <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#0D0D0D]">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection("company")}
                    className="hover:text-[#EA580C] transition-colors cursor-pointer"
                  >
                    About SEARLOK
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection("intelligence")}
                    className="hover:text-[#EA580C] transition-colors cursor-pointer"
                  >
                    Intelligence
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection("benchmarks")}
                    className="hover:text-[#EA580C] transition-colors cursor-pointer"
                  >
                    Benchmarks
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveDoc("contact")}
                    className="hover:text-[#EA580C] transition-colors cursor-pointer"
                  >
                    Contact
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#6E6E80]">
                Products
              </h3>
              <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#0D0D0D]">
                <li>
                  <a
                    href={BROWSER_SUBDOMAIN_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#D71920] transition-colors"
                  >
                    SEARLOK Browser
                  </a>
                </li>
                <li>
                  <a
                    href={JODAU_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#EA580C] transition-colors"
                  >
                    JODAU
                  </a>
                </li>
                <li>
                  <a
                    href={NLM_CHAT_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#EA580C] transition-colors"
                  >
                    NLM Chat
                  </a>
                </li>
                <li>
                  <a
                    href={NLM_AGENT_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#EA580C] transition-colors"
                  >
                    NLM Agent
                  </a>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection("products")}
                    className="hover:text-[#EA580C] transition-colors cursor-pointer"
                  >
                    NLM Workspace · Coming soon
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#6E6E80]">
                Resources
              </h3>
              <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#0D0D0D]">
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveDoc("updates")}
                    className="hover:text-[#EA580C] transition-colors cursor-pointer"
                  >
                    Updates &amp; Roadmap
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveDoc("documentation")}
                    className="hover:text-[#EA580C] transition-colors cursor-pointer"
                  >
                    Documentation
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenDevelopers}
                    className="hover:text-[#EA580C] transition-colors cursor-pointer"
                  >
                    Developer API
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveDoc("support")}
                    className="hover:text-[#EA580C] transition-colors cursor-pointer"
                  >
                    Support
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#6E6E80]">
                Trust &amp; Legal
              </h3>
              <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#0D0D0D]">
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveDoc("privacy")}
                    className="hover:text-[#EA580C] transition-colors cursor-pointer"
                  >
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveDoc("terms")}
                    className="hover:text-[#EA580C] transition-colors cursor-pointer"
                  >
                    Terms of Use
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveDoc("security")}
                    className="hover:text-[#EA580C] transition-colors cursor-pointer"
                  >
                    Security &amp; Safety
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveDoc("cookies")}
                    className="hover:text-[#EA580C] transition-colors cursor-pointer"
                  >
                    Cookie Policy
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 pt-7 border-t border-[#E5E5E7] text-center space-y-3">
            <p className="text-[13.5px] sm:text-[14px] font-bold tracking-[-0.01em] text-[#0D0D0D]">
              &copy; 2026 SEARLOK. All rights reserved.{" "}
              <span aria-hidden="true" className="mx-1 text-[#6E6E80]">&middot;</span>{" "}
              <span className="whitespace-nowrap">
                {lang === "ne" ? cal.bsFullNe : cal.bsFull}
              </span>
            </p>
            <p className="text-[14px] sm:text-[15px] font-extrabold tracking-[-0.015em] text-[#0D0D0D]">
              Built in Nepal. Made for the World.
            </p>
            <div className="pt-2 flex justify-center">
              <NiguroLogo size="sm" />
            </div>
          </div>
        </div>
      </footer>

      <NepalFixedBottomRibbon active />

      <CorporateInfoModal
        docKey={activeDoc}
        onClose={() => setActiveDoc(null)}
        onOpenDevelopers={onOpenDevelopers}
      />
    </div>
  );
};
