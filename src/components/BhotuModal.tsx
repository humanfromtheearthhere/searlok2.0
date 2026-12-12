import React, { useState, useEffect, useRef } from "react";
import { Sparkles, X, Send, Globe, ExternalLink, Maximize2, Minimize2 } from "lucide-react";
import { LangCode } from "../data/niguroData";
import {
  PUNTE_LOGO_SRC,
  PUNTE_SPARKLE_ANIM_SRC,
} from "./NiguroLogo";
import { askPunteAI, GroundedSource } from "../services/liveServices";
import { useLiveNepalCalendar } from "../utils/nepaliCalendar";

interface BhotuMessage {
  role: "user" | "assistant";
  text: string;
  error?: boolean;
  sources?: GroundedSource[];
}

interface BhotuModalProps {
  open: boolean;
  initialPrompt?: string;
  lang: LangCode;
  onClose: () => void;
}

export const BhotuModal: React.FC<BhotuModalProps> = ({
  open,
  initialPrompt,
  lang,
  onClose,
}) => {
  const cal = useLiveNepalCalendar();
  const [expanded, setExpanded] = useState(false);

  const [messages, setMessages] = useState<BhotuMessage[]>(() => [
    {
      role: "assistant",
      text: `Namaste! I'm PUNTE (पुन्टे) on SearLok. Today is ${cal.bsFull} (${cal.weekdayEn}, ${cal.adFormatted}) — ${cal.specialToday.title}. Ask me anything in English, नेपाली, or Romanized Nepali!`,
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const lastAutoPrompt = useRef<string | undefined>(undefined);

  const suggestedPrompts = [
    `What is special today (${cal.bsShort}) and NEPSE summary?`,
    "Compare Kathmandu and Pokhara weather right now",
    "आजको सुन र पेट्रोलको मूल्य कति छ?",
    "Latest Nepal Premier League cricket updates",
  ];

  // Keep welcome message fresh when day changes if user hasn't started chatting yet
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].role === "assistant") {
        return [
          {
            role: "assistant",
            text: `Namaste! I'm PUNTE (पुन्टे) on SearLok. Today is ${cal.bsFull} (${cal.weekdayEn}, ${cal.adFormatted}) — ${cal.specialToday.title}. Ask me anything in English, नेपाली, or Romanized Nepali!`,
          },
        ];
      }
      return prev;
    });
  }, [cal.bsFull, cal.weekdayEn, cal.adFormatted, cal.specialToday.title]);

  useEffect(() => {
    if (open && initialPrompt && initialPrompt !== lastAutoPrompt.current) {
      lastAutoPrompt.current = initialPrompt;
      sendMessage(initialPrompt);
    }
    if (!open) {
      lastAutoPrompt.current = undefined;
    }
  }, [open, initialPrompt]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    setInput("");
    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setLoading(true);

    try {
      const data = await askPunteAI(trimmed, lang);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: data.answer,
          sources: Array.isArray(data.sources) ? data.sources : [],
        },
      ]);
    } catch (err) {
      const errMsg =
        err instanceof Error
          ? err.message
          : "Could not reach PUNTE (पुन्टे). Please try again.";
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: errMsg,
          error: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="punte-title"
      className={`fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs transition-all ${
        expanded ? "p-0" : "p-3 sm:p-6"
      }`}
    >
      <div
        className={`w-full bg-[var(--ng-card)] border border-[var(--ng-line)] shadow-2xl flex flex-col overflow-hidden transition-all duration-200 ${
          expanded
            ? "h-dvh max-w-none rounded-none"
            : "max-w-[680px] h-[min(84dvh,680px)] rounded-2xl"
        }`}
      >
        <div className="px-4 py-3 border-b border-[var(--ng-line)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src={PUNTE_LOGO_SRC}
              alt="PUNTE (पुन्टे)"
              loading="eager"
              decoding="sync"
              fetchPriority="high"
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-full object-cover bg-white border border-[var(--ng-line)]/70 shrink-0 shadow-xs"
            />
            <div>
              <h2
                id="punte-title"
                className="text-sm font-extrabold text-[var(--ng-ink-strong)] flex items-center gap-1.5"
              >
                <span>PUNTE (पुन्टे)</span>
                <Sparkles className="w-3.5 h-3.5 text-[var(--ng-brand)]" />
              </h2>
              <p className="text-[11px] text-[var(--ng-sub)]">
                Live AI &amp; SearLok assistant · {cal.bsShort} ({cal.specialToday.title})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              aria-label={expanded ? "Restore chat size" : "Expand chat fullscreen"}
              title={expanded ? "Restore size" : "Full screen"}
              className="w-8 h-8 rounded-full hover:bg-[var(--ng-fill)] grid place-items-center text-[var(--ng-sub)] hover:text-[var(--ng-ink-strong)] cursor-pointer"
            >
              {expanded ? (
                <Minimize2 className="w-4 h-4" />
              ) : (
                <Maximize2 className="w-4 h-4" />
              )}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close PUNTE"
              className="w-8 h-8 rounded-full hover:bg-[var(--ng-fill)] grid place-items-center text-[var(--ng-sub)] hover:text-[var(--ng-ink-strong)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="relative flex-1 overflow-hidden bg-white dark:bg-[var(--ng-canvas)]">
          <video
            src="/assets/aistudio/dot-shape-animated-animation-gif-download-15693830_5d16958d.mp4"
            autoPlay
            loop
            muted
            playsInline
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none opacity-65 dark:invert dark:opacity-25"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-white/45 dark:bg-[var(--ng-canvas)]/55 pointer-events-none"
          />
          <div className="relative z-10 h-full overflow-y-auto p-4 sm:p-5 space-y-3">
            <div className={expanded ? "max-w-3xl mx-auto space-y-3" : "space-y-3"}>
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${
                  m.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-line ${
                    m.role === "user"
                      ? "bg-[var(--ng-brand)] text-white rounded-br-xs"
                      : m.error
                      ? "bg-[var(--ng-red)]/10 text-[var(--ng-red)] border border-[var(--ng-red)]/25 rounded-bl-xs"
                      : "bg-[var(--ng-fill)] text-[var(--ng-ink)] rounded-bl-xs"
                  }`}
                >
                  {m.text}
                </div>
                {m.sources && m.sources.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1.5 max-w-[85%]">
                    {m.sources.map((src, sIdx) => (
                      <a
                        key={`${src.url}-${sIdx}`}
                        href={src.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--ng-fill)] hover:bg-[var(--ng-fill-2)] text-[11px] font-medium text-[var(--ng-sub)] hover:text-[var(--ng-brand)] transition-colors"
                      >
                        <Globe className="w-2.5 h-2.5 text-[var(--ng-brand)]" />
                        <span className="truncate max-w-[140px]">{src.domain}</span>
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-start px-1">
                <div className="inline-flex items-center justify-center rounded-2xl rounded-bl-xs bg-white/95 border border-[var(--ng-line)]/80 p-1.5 shadow-xs">
                  <img
                    src={PUNTE_SPARKLE_ANIM_SRC}
                    alt="Generating"
                    className="w-8 h-8 object-contain rounded-lg"
                  />
                </div>
              </div>
            )}

            {messages.length <= 1 && !loading && (
              <div className="pt-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--ng-faint)] mb-2">
                  Try asking PUNTE (पुन्टे)
                </p>
                <div className="flex flex-wrap gap-2">
                  {suggestedPrompts.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => sendMessage(p)}
                      className="text-left px-3 py-1.5 rounded-xl bg-[var(--ng-fill)] hover:bg-[var(--ng-fill-2)] text-xs font-medium text-[var(--ng-ink)] transition-colors cursor-pointer"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            )}

              <div ref={bottomRef} />
            </div>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="p-3 border-t border-[var(--ng-line)] bg-[var(--ng-card)]"
        >
          <div className={`flex items-center gap-2 ${expanded ? "max-w-3xl mx-auto" : ""}`}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask PUNTE (पुन्टे) in English or नेपाली..."
              className="flex-1 h-10 px-4 rounded-full bg-[var(--ng-fill)] text-sm text-[var(--ng-ink)] placeholder:text-[var(--ng-faint)] outline-none focus:ring-1 focus:ring-[var(--ng-brand)]"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="Send message"
              className="w-10 h-10 rounded-full bg-[var(--ng-brand)] hover:bg-[var(--ng-brand-hover)] disabled:opacity-45 text-white grid place-items-center transition-colors cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
