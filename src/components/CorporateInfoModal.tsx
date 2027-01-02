import React, { useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  ArrowUpRight,
  FileText,
  ShieldCheck,
  HelpCircle,
  Bell,
  Mail,
  Lock,
  Cookie,
} from "lucide-react";
import { SEARLOK_LOGO_SRC } from "./NiguroLogo";

export type CorporateDocKey =
  | "contact"
  | "updates"
  | "documentation"
  | "support"
  | "privacy"
  | "terms"
  | "security"
  | "cookies"
  | null;

interface CorporateInfoModalProps {
  docKey: CorporateDocKey;
  onClose: () => void;
  onOpenDevelopers: () => void;
}

const DOC_CONTENT: Record<
  Exclude<CorporateDocKey, null>,
  {
    eyebrow: string;
    title: string;
    Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
    lead: string;
    sections: Array<{ heading: string; body: string }>;
  }
> = {
  privacy: {
    eyebrow: "LEGAL · PRIVACY POLICY",
    title: "Privacy Policy",
    Icon: ShieldCheck,
    lead: "Effective December 2026. SEARLOK builds software with minimal data collection, transparent controls, and cryptographic protection across SEARLOK Browser, JODAU, and upcoming NLM services.",
    sections: [
      {
        heading: "1. Information We Process",
        body: "We process only information strictly required to operate requested services — such as active search queries on browser.searlok.xyz, optional user-submitted account records on JODAU (jodau.xyz), and technical reliability diagnostics.",
      },
      {
        heading: "2. Search & Discovery Independence",
        body: "SEARLOK does not sell personal search histories or behavioral browsing profiles to third-party advertising brokers. Ephemeral request metadata is discarded after routing.",
      },
      {
        heading: "3. Data Security & Retention",
        body: "All network transport is enforced over TLS 1.3. Optional account profiles and developer credentials are isolated, encrypted at rest, and deleted promptly upon verified user request.",
      },
      {
        heading: "4. Your Privacy Rights",
        body: "Users globally — including residents of Nepal, the EEA, the UK, and North America — may request access, export, correction, or complete deletion of personal data by contacting privacy@searlok.xyz.",
      },
    ],
  },
  terms: {
    eyebrow: "LEGAL · TERMS OF USE",
    title: "Terms of Use",
    Icon: FileText,
    lead: "Guidelines governing access to SEARLOK corporate sites, SEARLOK Browser, JODAU, developer documentation, and AI research publications.",
    sections: [
      {
        heading: "1. Acceptable & Lawful Use",
        body: "SEARLOK services may be used for lawful personal, research, and commercial discovery. Automated scraping, denial-of-service probing, or attempts to bypass rate limits are strictly prohibited.",
      },
      {
        heading: "2. Intellectual Property & Trademarks",
        body: "The SEARLOK name, red crest emblem, NLM1 model family identifiers, SEARLOK Browser interface, and JODAU trademarks remain the exclusive intellectual property of SEARLOK.",
      },
      {
        heading: "3. Benchmark & Model Evaluations",
        body: "Published NLM1 evaluation benchmarks reflect controlled automated harness runs as documented in our System Card and are provided transparently for engineering reference.",
      },
      {
        heading: "4. Disclaimers & Jurisdiction",
        body: "Services are provided on an as-available basis. Disputes are governed under applicable Nepalese corporate and international digital commerce law.",
      },
    ],
  },
  security: {
    eyebrow: "TRUST · SECURITY & SAFETY",
    title: "Security & Responsible AI",
    Icon: Lock,
    lead: "SEARLOK enforces defense-in-depth infrastructure controls and deterministic verification gates across every platform.",
    sections: [
      {
        heading: "Zero-Trust Service Isolation",
        body: "SEARLOK Browser (browser.searlok.xyz), JODAU (jodau.xyz), and NLM evaluation clusters operate in segmented runtime environments with strict credential isolation.",
      },
      {
        heading: "Deterministic Output Verification",
        body: "NLM1 Ultimate incorporates multi-model cross-checking gates to prevent malformed schemas, logic drift, and unverified hallucinations on structured workloads.",
      },
      {
        heading: "Vulnerability Disclosure",
        body: "Security researchers discovering issues in searlok.xyz subdomains or APIs are encouraged to report findings responsibly to security@searlok.xyz.",
      },
    ],
  },
  cookies: {
    eyebrow: "LEGAL · COOKIE POLICY",
    title: "Cookies & Local Preferences",
    Icon: Cookie,
    lead: "SEARLOK keeps browser storage lean, purposeful, and strictly transparent.",
    sections: [
      {
        heading: "Essential Functional Storage",
        body: "Language selection (EN/NE), theme state, and session authentication tokens are stored locally only when required to preserve your chosen settings.",
      },
      {
        heading: "No Third-Party Ad Trackers",
        body: "We do not deploy third-party advertising pixels, cross-domain fingerprinting scripts, or retargeting trackers across searlok.xyz.",
      },
    ],
  },
  updates: {
    eyebrow: "RESOURCES · ROADMAP & UPDATES",
    title: "SEARLOK Ecosystem Updates",
    Icon: Bell,
    lead: "Key engineering milestones across our active platforms and upcoming intelligence releases.",
    sections: [
      {
        heading: "SEARLOK Browser (browser.searlok.xyz)",
        body: "Live web discovery engine featuring instant search routing, regional portals, and seamless /browser domain redirection.",
      },
      {
        heading: "JODAU (jodau.xyz)",
        body: "Active social and community platform connecting creators, teams, and conversations globally.",
      },
      {
        heading: "NLM1 & NLM1 Ultimate",
        body: "Flagship 4-model fusion architecture verified #1 across our December 2026 Frontier, Coding, and Stress evaluation benchmarks.",
      },
      {
        heading: "Chat with NLM (nlm.searlok.xyz)",
        body: "Live official web portal for chatting with NLM, also reachable via /nlm.",
      },
      {
        heading: "NLM Agent (agent.nlm.searlok.xyz / agent.searlok.xyz)",
        body: "Workspace AI assistant connected to Gmail, Google Drive, Google Calendar, and productivity tools, also reachable via /agent.",
      },
      {
        heading: "NLM Workspace",
        body: "Upcoming · Coming soon.",
      },
    ],
  },
  documentation: {
    eyebrow: "RESOURCES · DOCUMENTATION",
    title: "Technical Documentation",
    Icon: FileText,
    lead: "API guides and architectural specifications for SEARLOK web discovery and developer tooling.",
    sections: [
      {
        heading: "Developer Platform",
        body: "Access SEARLOK's web search endpoints, regional feeds, and query integrations directly via the Developer portal.",
      },
      {
        heading: "Chat with NLM & NLM Agent",
        body: "Launch NLM Chat at nlm.searlok.xyz and NLM Agent at agent.nlm.searlok.xyz or agent.searlok.xyz.",
      },
      {
        heading: "NLM Workspace",
        body: "Upcoming · Coming soon.",
      },
    ],
  },
  support: {
    eyebrow: "RESOURCES · SUPPORT",
    title: "Product Support",
    Icon: HelpCircle,
    lead: "Operational guidance for users, organizations, and developers across SEARLOK platforms.",
    sections: [
      {
        heading: "SEARLOK Browser & Search",
        body: "Access live web browsing directly at browser.searlok.xyz or configure regional preferences from the interface header.",
      },
      {
        heading: "JODAU, NLM Chat & NLM Agent",
        body: "Visit jodau.xyz for community support, nlm.searlok.xyz for Chat with NLM, and agent.nlm.searlok.xyz (or agent.searlok.xyz) for NLM Agent. NLM Workspace is upcoming (Coming soon).",
      },
    ],
  },
  contact: {
    eyebrow: "SEARLOK · CONTACT",
    title: "Connect with SEARLOK",
    Icon: Mail,
    lead: "Founded in Kathmandu, Nepal — engineering foundational web, community, and AI software for the world.",
    sections: [
      {
        heading: "Headquarters & Engineering",
        body: "Kathmandu, Nepal · Operating global digital platforms at searlok.xyz, browser.searlok.xyz, jodau.xyz, nlm.searlok.xyz, and agent.nlm.searlok.xyz (agent.searlok.xyz).",
      },
      {
        heading: "General, Legal & Security Inquiries",
        body: "Reach our teams at hello@searlok.xyz, privacy@searlok.xyz, or security@searlok.xyz.",
      },
    ],
  },
};

export const CorporateInfoModal: React.FC<CorporateInfoModalProps> = ({
  docKey,
  onClose,
  onOpenDevelopers,
}) => {
  useEffect(() => {
    if (!docKey) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [docKey, onClose]);

  const content = docKey ? DOC_CONTENT[docKey] : null;
  const Icon = content?.Icon;

  return (
    <AnimatePresence>
      {docKey && content && Icon && (
        <motion.div
          key="corp-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sl-corp-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0D0D0D]/50 backdrop-blur-[3px]"
          onClick={onClose}
        >
          <motion.div
            key={docKey}
            initial={{ opacity: 0, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.985 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[580px] rounded-2xl bg-white border border-[#E5E5E7] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-[#E5E5E7] flex items-center justify-between gap-4 bg-[#FAFAFA]">
              <div className="flex items-center gap-2.5">
                <img
                  src={SEARLOK_LOGO_SRC}
                  alt="SEARLOK"
                  className="w-5 h-5 rounded-full object-contain"
                />
                <span className="text-[11px] font-semibold tracking-[0.07em] uppercase text-[#6E6E80]">
                  {content.eyebrow}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="w-8 h-8 rounded-lg text-[#6E6E80] hover:text-[#0D0D0D] hover:bg-[#EFEFF1] grid place-items-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#F4F4F6] border border-[#E5E5E7] text-[#0D0D0D] grid place-items-center shrink-0 mt-0.5">
                  <Icon className="w-4.5 h-4.5" strokeWidth={1.7} />
                </div>
                <div>
                  <h2
                    id="sl-corp-modal-title"
                    className="text-[20px] font-semibold tracking-[-0.02em] text-[#0D0D0D]"
                  >
                    {content.title}
                  </h2>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-[#6E6E80]">
                    {content.lead}
                  </p>
                </div>
              </div>

              <div className="divide-y divide-[#E5E5E7] border-y border-[#E5E5E7]">
                {content.sections.map((sec) => (
                  <div key={sec.heading} className="py-4">
                    <h3 className="text-[14px] font-semibold text-[#0D0D0D]">
                      {sec.heading}
                    </h3>
                    <p className="mt-1.5 text-[13.5px] leading-relaxed text-[#6E6E80]">
                      {sec.body}
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                {docKey === "documentation" ? (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenDevelopers();
                    }}
                    className="h-9 px-4 rounded-full bg-[#0D0D0D] hover:bg-[#27272A] text-white text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>Open Developer Docs</span>
                    <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                  </button>
                ) : (
                  <a
                    href="https://browser.searlok.xyz"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[13px] font-medium text-[#0D0D0D] hover:text-[#EA580C] inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Visit SEARLOK Browser</span>
                    <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.75} />
                  </a>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  className="h-9 px-4 rounded-full border border-[#E5E5E7] bg-white hover:bg-[#F7F7F8] text-[13px] font-medium text-[#0D0D0D] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Close
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
