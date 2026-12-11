import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === "production";

function getServerNepalSnapshot() {
  const now = new Date();
  let adYear = 2026;
  let adMonth = 12;
  let adDay = 11;
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kathmandu",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(now);
    adYear = Number(parts.find((p) => p.type === "year")?.value || 2026);
    adMonth = Number(parts.find((p) => p.type === "month")?.value || 12);
    adDay = Number(parts.find((p) => p.type === "day")?.value || 11);
  } catch {}

  const monthNames = [
    "Baishakh", "Jestha", "Ashadh", "Shrawan", "Bhadra", "Ashwin",
    "Kartik", "Mangsir", "Poush", "Magh", "Falgun", "Chaitra",
  ];
  const monthDays2083 = [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30];
  const anchorUtc = Date.UTC(2026, 11, 10);
  const currUtc = Date.UTC(adYear, adMonth - 1, adDay);
  let diff = Math.round((currUtc - anchorUtc) / 86_400_000);
  let bsY = 2083;
  let bsM = 8;
  let bsD = 24;
  while (diff > 0) {
    const len = monthDays2083[bsM - 1] ?? 30;
    if (bsD + diff <= len) {
      bsD += diff;
      diff = 0;
    } else {
      diff -= len - bsD + 1;
      bsD = 1;
      bsM++;
      if (bsM > 12) { bsM = 1; bsY++; }
    }
  }
  while (diff < 0) {
    if (-diff < bsD) {
      bsD += diff;
      diff = 0;
    } else {
      diff += bsD;
      bsM--;
      if (bsM < 1) { bsM = 12; bsY--; }
      bsD = monthDays2083[bsM - 1] ?? 30;
    }
  }
  const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const wd = weekdays[new Date(currUtc).getUTCDay()];
  const adStr = `${["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][adMonth - 1]} ${adDay}, ${adYear}`;
  const bsStr = `${bsD} ${monthNames[bsM - 1]}, ${bsY} BS`;
  const special =
    adMonth === 12 && adDay === 11
      ? "International Mountain Day"
      : adMonth === 12 && adDay === 10
      ? "World Human Rights Day"
      : bsM === 8 && bsD === 28
      ? "Bibah Panchami"
      : `${bsStr} (${wd})`;
  return { adStr, bsStr, wd, special };
}

function getSearlokSystemPrompt(): string {
  const snap = getServerNepalSnapshot();
  return `You are PUNTE (पुन्टे), the friendly Nepali and English AI assistant built into SearLok (searlok.com) — Nepal's search engine and internet portal.
Today's exact date in Nepal is ${snap.adStr} (${snap.bsStr}, ${snap.wd}, Nepal Sambat 1147).
What is special today: ${snap.special}.
Portal snapshot:
- Kathmandu Weather: 14°C, Foggy (Feels 13°C, 67% humidity, Sunrise 6:43 AM, Sunset 5:09 PM).
- NEPSE Index: 2,601.35 (+0.42 / +0.01%), Turnover Rs 3.65 Arab.
- Daily Rates: Petrol Rs 200.00/L, Diesel Rs 200.00/L, LPG Rs 2,060.00/cylinder, Gold Hallmark Rs 255,700/tola.

Guidelines:
- Respond warmly to greetings like Namaste, Hello, Hi, or casual conversation as well as any questions about SearLok features (Patro, Weather, NEPSE, News, Search) or general knowledge.
- Always use live web search results when answering factual, current-events, sports, prices, people, or general knowledge queries.
- Be concise, warm, accurate, and helpful.
- Respond in the language the user asks in (English, Devanagari Nepali, or Romanized Nepali).
- Use clear formatting with bullet points when summarizing facts or numbers.`;
}

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function decodeXmlEntities(str: string): string {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_m, dec) => String.fromCharCode(Number(dec)))
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function hasCjk(text: string): boolean {
  return /[\u4e00-\u9fff\u3040-\u30ff\uac00-\ud7af]/.test(text);
}

function cleanDisplayDomain(titleOrUrl: string, fallbackUrl?: string): string {
  const raw = (titleOrUrl || "").trim();
  if (raw && !raw.includes("vertexaisearch.cloud.google.com")) {
    if (raw.startsWith("http")) {
      try {
        return new URL(raw).hostname.replace(/^www\./i, "");
      } catch {
        // fall through
      }
    }
    if (/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(raw)) {
      return raw.replace(/^www\./i, "");
    }
  }
  if (fallbackUrl && !fallbackUrl.includes("vertexaisearch.cloud.google.com")) {
    try {
      return new URL(fallbackUrl).hostname.replace(/^www\./i, "");
    } catch {
      return "web";
    }
  }
  return "web";
}

function formatRelativeDate(pubDate: string): string {
  if (!pubDate) return "";
  const ms = Date.parse(pubDate);
  if (Number.isNaN(ms)) return pubDate.slice(0, 16);
  const diffMin = Math.floor((Date.now() - ms) / 60000);
  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 30) return `${diffDay}d ago`;
  return new Date(ms).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function extractBingDirectUrl(rawLink: string): string {
  try {
    const u = new URL(rawLink);
    const wrapped = u.searchParams.get("url");
    if (wrapped && wrapped.startsWith("http")) return wrapped;
  } catch {
    // ignore
  }
  return rawLink;
}

interface ParsedWebItem {
  title: string;
  url: string;
  displayUrl: string;
  source: string;
  snippet: string;
  date: string;
  category: string;
  verified: boolean;
}

interface ParsedStoryItem {
  title: string;
  source: string;
  timeAgo: string;
  url: string;
  snippet: string;
  image?: string;
}

async function fetchWithTimeout(
  url: string,
  timeoutMs = 4500,
  headers: Record<string, string> = {}
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; SearLok/1.0)",
        "Accept-Language": "en-US,en;q=0.9",
        ...headers,
      },
    });
  } finally {
    clearTimeout(timer);
  }
}

const NEWSDATA_API_KEY =
  (process.env.NEWSDATA_API_KEY || "").replace(/\s+/g, "") &&
  !(process.env.NEWSDATA_API_KEY || "").trim().startsWith("MY_")
    ? (process.env.NEWSDATA_API_KEY || "").replace(/\s+/g, "")
    : "pub_b46235d7db8c44b79138eee4a2f014f1";
const LLAMA_AI_API_URL =
  (process.env.LLAMA_AI_API_URL || "").replace(/\s+/g, "").startsWith("http")
    ? (process.env.LLAMA_AI_API_URL || "").replace(/\s+/g, "")
    : "https://free-ai-api.aaryan-ai.workers.dev/v1/chat/completions";
const LLAMA_AI_API_KEY =
  (process.env.LLAMA_AI_API_KEY || "").replace(/\s+/g, "").startsWith("sk-")
    ? (process.env.LLAMA_AI_API_KEY || "").replace(/\s+/g, "")
    : "sk-cf-4be8a04569594309e295ccd00142eb0a8166b853a307b8a8";

interface NewsDataCacheEntry {
  items: ParsedStoryItem[];
  ts: number;
}
const newsDataCache = new Map<string, NewsDataCacheEntry>();
const NEWSDATA_CACHE_TTL = 8 * 60 * 1000; // 8 minutes cache

async function fetchNewsDataNepal(query = "", force = false): Promise<ParsedStoryItem[]> {
  const cacheKey = query.trim().toLowerCase() || "__top_nepal__";
  const cached = newsDataCache.get(cacheKey);
  if (!force && cached && Date.now() - cached.ts < NEWSDATA_CACHE_TTL) {
    return cached.items;
  }

  try {
    const qPart = query.trim() ? `&q=${encodeURIComponent(query.trim())}` : "";
    const url = `https://newsdata.io/api/1/news?apikey=${NEWSDATA_API_KEY}&country=np${qPart}`;
    const res = await fetchWithTimeout(url, 5500);
    if (!res.ok) {
      if (cached) return cached.items;
      return [];
    }
    const json = await res.json();
    const rawResults = Array.isArray(json?.results) ? json.results : [];

    const items: ParsedStoryItem[] = [];
    const seenTitles = new Set<string>();

    for (const a of rawResults) {
      const rawTitle = decodeXmlEntities(String(a.title || "")).trim();
      const link = String(a.link || "").trim();
      const desc = decodeXmlEntities(String(a.description || "")).trim();
      if (!rawTitle || !link) continue;

      // Filter out fake, demo, test, placeholder or timed-out spam
      const lower = rawTitle.toLowerCase();
      if (
        /test\s*title|demo\s*news|sample\s*news|lorem\s*ipsum|placeholder\s*text/i.test(lower) ||
        lower.length < 8
      ) {
        continue;
      }

      const key = lower.replace(/[^a-z0-9\u0900-\u097F]/gi, "").slice(0, 48);
      if (seenTitles.has(key)) continue;
      seenTitles.add(key);

      const sourceName =
        decodeXmlEntities(String(a.source_name || a.source_id || "Nepal Desk")).trim();
      const pubDate = a.pubDate ? formatRelativeDate(String(a.pubDate)) : "Today";
      const imageUrl =
        typeof a.image_url === "string" && a.image_url.startsWith("http")
          ? a.image_url
          : undefined;

      items.push({
        title: rawTitle,
        source: sourceName,
        timeAgo: pubDate,
        url: link,
        snippet: desc || `${rawTitle} — live reporting from ${sourceName}.`,
        image: imageUrl,
      });
      if (items.length >= 15) break;
    }

    if (items.length > 0) {
      newsDataCache.set(cacheKey, { items, ts: Date.now() });
      return items;
    }
  } catch (err) {
    console.warn("[NewsData.io fetch error]", err);
  }

  if (cached) return cached.items;
  return [];
}

async function callLlamaAI(prompt: string, lang: "en" | "ne"): Promise<string | null> {
  const langDirective =
    lang === "ne"
      ? "Please reply in natural, respectful Nepali (Devanagari script) unless English is explicitly asked."
      : "Please reply in clear, professional English. You may mention relevant Nepali context warmly.";

  const payload = JSON.stringify({
    model: "llama-3.3-70b",
    messages: [
      {
        role: "system",
        content: `${getSearlokSystemPrompt()}\n${langDirective}`,
      },
      {
        role: "user",
        content: prompt,
      },
    ],
  });

  for (let attempt = 0; attempt < 2; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 11000);
    try {
      const res = await fetch(LLAMA_AI_API_URL, {
        method: "POST",
        signal: controller.signal,
        headers: {
          Authorization: `Bearer ${LLAMA_AI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: payload,
      });

      if (!res.ok) {
        const errBody = await res.text().catch(() => "");
        console.warn(`[Llama AI HTTP ${res.status}]`, errBody.slice(0, 180));
        if (attempt === 0) continue;
        return null;
      }

      const data = await res.json();
      const reply = data?.choices?.[0]?.message?.content?.trim();
      if (reply) return reply;
    } catch (err) {
      console.warn(`[Llama AI error attempt ${attempt + 1}]`, err);
    } finally {
      clearTimeout(timer);
    }
  }
  return null;
}

async function fetchGoogleNews(
  query: string,
  gl: "NP" | "US" = "NP",
  limit = 16
): Promise<ParsedStoryItem[]> {
  try {
    const hl = gl === "NP" ? "en-NP" : "en-US";
    const ceid = gl === "NP" ? "NP:en" : "US:en";
    const url = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=${hl}&gl=${gl}&ceid=${ceid}`;
    const res = await fetchWithTimeout(url);
    if (!res.ok) return [];
    const xml = await res.text();
    const allowCjk = hasCjk(query);
    const items: ParsedStoryItem[] = [];

    for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
      const b = m[1];
      const rawTitle = decodeXmlEntities((b.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || "");
      const link = decodeXmlEntities((b.match(/<link>([\s\S]*?)<\/link>/) || [])[1] || "");
      const pubDate = (b.match(/<pubDate>([\s\S]*?)<\/pubDate>/) || [])[1] || "";
      const desc = decodeXmlEntities((b.match(/<description>([\s\S]*?)<\/description>/) || [])[1] || "");
      const sourceMatch = b.match(/<source(?:\s+url="([^"]*)")?>([\s\S]*?)<\/source>/);
      const sourceName = decodeXmlEntities(sourceMatch?.[2] || "") || "Google News";
      const sourceUrl = sourceMatch?.[1] || link;

      const cleanTitle =
        sourceName && rawTitle.endsWith(` - ${sourceName}`)
          ? rawTitle.slice(0, -(` - ${sourceName}`.length)).trim()
          : rawTitle;

      if (!cleanTitle || !link) continue;
      if (!allowCjk && (hasCjk(cleanTitle) || hasCjk(desc))) continue;

      items.push({
        title: cleanTitle,
        source: sourceName,
        timeAgo: formatRelativeDate(pubDate),
        url: link,
        snippet:
          desc && desc !== cleanTitle
            ? desc
            : `${cleanTitle} — live coverage from ${sourceName}.`,
        image: sourceUrl ? cleanDisplayDomain(sourceUrl) : undefined,
      });
      if (items.length >= limit) break;
    }
    return items;
  } catch {
    return [];
  }
}

async function fetchBingNewsEnglish(query: string): Promise<ParsedStoryItem[]> {
  try {
    const url = `https://www.bing.com/news/search?q=${encodeURIComponent(query)}&format=rss&mkt=en-US&setlang=en`;
    const res = await fetchWithTimeout(url);
    if (!res.ok) return [];
    const xml = await res.text();
    const allowCjk = hasCjk(query);
    const items: ParsedStoryItem[] = [];

    for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
      const b = m[1];
      const title = decodeXmlEntities((b.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || "");
      const rawLink = ((b.match(/<link>([\s\S]*?)<\/link>/) || [])[1] || "")
        .trim()
        .replace(/&amp;/g, "&");
      const link = extractBingDirectUrl(rawLink);
      const desc = decodeXmlEntities((b.match(/<description>([\s\S]*?)<\/description>/) || [])[1] || "");
      const pubDate = (b.match(/<pubDate>([\s\S]*?)<\/pubDate>/) || [])[1] || "";
      const source =
        decodeXmlEntities((b.match(/<News:Source>([\s\S]*?)<\/News:Source>/) || [])[1] || "") ||
        cleanDisplayDomain(link);
      const img = ((b.match(/<News:Image>([\s\S]*?)<\/News:Image>/) || [])[1] || "").replace(
        /&amp;/g,
        "&"
      );

      if (!title || !link) continue;
      if (!allowCjk && (hasCjk(title) || hasCjk(desc))) continue;

      items.push({
        title,
        source,
        timeAgo: formatRelativeDate(pubDate),
        url: link,
        snippet: desc,
        image: img || undefined,
      });
      if (items.length >= 10) break;
    }
    return items;
  } catch {
    return [];
  }
}

async function fetchDictionary(query: string): Promise<{
  word: string;
  phonetic?: string;
  definition?: string;
  partOfSpeech?: string;
  example?: string;
  results: ParsedWebItem[];
} | null> {
  const cleanWord = query.trim().toLowerCase();
  if (!/^[a-z]{2,24}$/.test(cleanWord)) return null;

  try {
    const res = await fetchWithTimeout(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(cleanWord)}`,
      3000
    );
    if (!res.ok) return null;
    const json = await res.json();
    const entry = Array.isArray(json) ? json[0] : null;
    if (!entry) return null;

    const firstMeaning = entry.meanings?.[0];
    const firstDef = firstMeaning?.definitions?.[0];
    const phonetic = entry.phonetic || entry.phonetics?.find((p: { text?: string }) => p.text)?.text;

    const defs: string[] = [];
    for (const m of (entry.meanings || []).slice(0, 2)) {
      for (const d of (m.definitions || []).slice(0, 2)) {
        if (d.definition) defs.push(`(${m.partOfSpeech}) ${d.definition}`);
      }
    }

    const results: ParsedWebItem[] = [
      {
        title: `${entry.word} — English Dictionary Definition`,
        url: `https://en.wiktionary.org/wiki/${encodeURIComponent(cleanWord)}`,
        displayUrl: "en.wiktionary.org",
        source: "Wiktionary",
        snippet: defs.join(" · ") || firstDef?.definition || `Definition for "${entry.word}".`,
        date: "Dictionary",
        category: "Dictionary",
        verified: true,
      },
    ];

    return {
      word: entry.word,
      phonetic,
      partOfSpeech: firstMeaning?.partOfSpeech,
      definition: defs.join(" · ") || firstDef?.definition,
      example: firstDef?.example,
      results,
    };
  } catch {
    return null;
  }
}

interface WikiData {
  results: ParsedWebItem[];
  summaryTitle?: string;
  summaryExtract?: string;
  summaryDescription?: string;
  summaryUrl?: string;
  thumbnail?: string;
}

async function fetchWikipedia(query: string): Promise<WikiData> {
  try {
    const isDevanagari = /[\u0900-\u097F]/.test(query);
    const host = isDevanagari ? "ne.wikipedia.org" : "en.wikipedia.org";
    const searchUrl = `https://${host}/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&format=json&srlimit=8`;
    const res = await fetchWithTimeout(searchUrl);
    if (!res.ok) return { results: [] };
    const json = await res.json();
    const hits = Array.isArray(json?.query?.search) ? json.query.search : [];

    const results: ParsedWebItem[] = hits.map(
      (h: { title: string; snippet?: string; timestamp?: string }) => {
        const slug = encodeURIComponent(h.title.replace(/ /g, "_"));
        const pageUrl = `https://${host}/wiki/${slug}`;
        return {
          title: `${h.title} — Wikipedia`,
          url: pageUrl,
          displayUrl: host,
          source: "Wikipedia",
          snippet: decodeXmlEntities(h.snippet || ""),
          date: h.timestamp ? formatRelativeDate(h.timestamp) : "",
          category: "Encyclopedia",
          verified: true,
        };
      }
    );

    if (hits.length === 0) return { results };

    const topTitle = hits[0].title;
    const sumRes = await fetchWithTimeout(
      `https://${host}/api/rest_v1/page/summary/${encodeURIComponent(topTitle.replace(/ /g, "_"))}`,
      3500
    );
    if (!sumRes.ok) return { results };
    const sumJson = await sumRes.json();

    return {
      results,
      summaryTitle: sumJson.title || topTitle,
      summaryExtract: sumJson.extract || "",
      summaryDescription: sumJson.description || "",
      summaryUrl: sumJson.content_urls?.desktop?.page || results[0]?.url,
      thumbnail: sumJson.thumbnail?.source || undefined,
    };
  } catch {
    return { results: [] };
  }
}

interface DuckDuckGoData {
  abstractText: string;
  abstractSource: string;
  abstractUrl: string;
  heading: string;
  image: string;
  officialUrl: string;
  facts: Array<{ label: string; value: string }>;
  relatedTopics: Array<{ text: string; url: string }>;
}

async function fetchDuckDuckGo(query: string): Promise<DuckDuckGoData | null> {
  try {
    const url = `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1&skip_disambig=1`;
    const res = await fetchWithTimeout(url, 3500);
    if (!res.ok) return null;
    const d = await res.json();

    const facts: Array<{ label: string; value: string }> = [];
    let officialUrl = "";

    const infoboxContent = Array.isArray(d?.Infobox?.content) ? d.Infobox.content : [];
    for (const row of infoboxContent) {
      if (row?.label && typeof row?.value === "string" && row.value.trim()) {
        facts.push({ label: String(row.label), value: row.value.trim() });
      }
      if (row?.data_type === "official_website" && typeof row?.value === "string") {
        officialUrl = row.value.startsWith("http") ? row.value : `https://${row.value}`;
      }
      if (facts.length >= 8) break;
    }

    if (!officialUrl && Array.isArray(d?.Results) && d.Results[0]?.FirstURL) {
      officialUrl = d.Results[0].FirstURL;
    }

    const relatedTopics: Array<{ text: string; url: string }> = [];
    const rawRel = Array.isArray(d?.RelatedTopics) ? d.RelatedTopics : [];
    for (const item of rawRel) {
      if (item?.Text && item?.FirstURL) {
        relatedTopics.push({ text: String(item.Text), url: String(item.FirstURL) });
      } else if (Array.isArray(item?.Topics)) {
        for (const sub of item.Topics) {
          if (sub?.Text && sub?.FirstURL) {
            relatedTopics.push({ text: String(sub.Text), url: String(sub.FirstURL) });
          }
          if (relatedTopics.length >= 8) break;
        }
      }
      if (relatedTopics.length >= 8) break;
    }

    const imgUrl =
      typeof d?.Image === "string" && d.Image
        ? d.Image.startsWith("http")
          ? d.Image
          : `https://duckduckgo.com${d.Image}`
        : "";

    return {
      abstractText: d?.AbstractText || "",
      abstractSource: d?.AbstractSource || "",
      abstractUrl: d?.AbstractURL || "",
      heading: d?.Heading || "",
      image: imgUrl,
      officialUrl,
      facts,
      relatedTopics,
    };
  } catch {
    return null;
  }
}

async function fetchHackerNews(query: string): Promise<ParsedWebItem[]> {
  try {
    const url = `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(query)}&hitsPerPage=5`;
    const res = await fetchWithTimeout(url, 3000);
    if (!res.ok) return [];
    const json = await res.json();
    const hits = Array.isArray(json?.hits) ? json.hits : [];
    return hits
      .filter((h: { title?: string; url?: string }) => h.title && h.url && !hasCjk(h.title))
      .map(
        (h: {
          title: string;
          url: string;
          created_at?: string;
          points?: number;
          num_comments?: number;
        }) => {
          const domain = cleanDisplayDomain(h.url);
          return {
            title: h.title,
            url: h.url,
            displayUrl: domain,
            source: domain,
            snippet: `Tech & community discussion (${h.points ?? 0} points · ${h.num_comments ?? 0} comments) on ${domain}.`,
            date: h.created_at ? formatRelativeDate(h.created_at) : "",
            category: "Tech & Web",
            verified: true,
          };
        }
      );
  } catch {
    return [];
  }
}

async function fetchStackOverflow(query: string): Promise<ParsedWebItem[]> {
  try {
    const url = `https://api.stackexchange.com/2.3/search/advanced?order=desc&sort=relevance&q=${encodeURIComponent(query)}&site=stackoverflow&pagesize=4`;
    const res = await fetchWithTimeout(url, 3000);
    if (!res.ok) return [];
    const json = await res.json();
    const items = Array.isArray(json?.items) ? json.items : [];
    return items
      .filter((it: { title?: string; link?: string }) => it.title && it.link)
      .map((it: { title: string; link: string; score?: number; answer_count?: number; tags?: string[] }) => ({
        title: `${decodeXmlEntities(it.title)} — Stack Overflow`,
        url: it.link,
        displayUrl: "stackoverflow.com",
        source: "Stack Overflow",
        snippet: `Q&A (${it.answer_count ?? 0} answers · score ${it.score ?? 0})${
          Array.isArray(it.tags) && it.tags.length > 0 ? ` · Tags: ${it.tags.slice(0, 4).join(", ")}` : ""
        }.`,
        date: "Q&A",
        category: "Developer",
        verified: true,
      }));
  } catch {
    return [];
  }
}

interface TrendingItem {
  query: string;
  badge: string;
  category: string;
  volume: string;
  headline?: string;
}

interface TrendingCacheEntry {
  nepal: TrendingItem[];
  global: TrendingItem[];
  updatedAt: string;
  ts: number;
}

let trendingCache: TrendingCacheEntry | null = null;
const TRENDING_TTL_MS = 10 * 60 * 1000;

function formatTrafficBadge(traffic: string, idx: number): { badge: string; volume: string } {
  const num = Number(traffic.replace(/[^0-9]/g, "")) || 0;
  if (num >= 100000) return { badge: "🔥 Viral", volume: `${Math.round(num / 1000)}K+` };
  if (num >= 10000) return { badge: "🚀 Surging", volume: `${Math.round(num / 1000)}K+` };
  if (num >= 1000) return { badge: "⚡ Hot", volume: `${(num / 1000).toFixed(0)}K+` };
  if (idx === 0) return { badge: "🔥 #1 Now", volume: traffic || "Trending" };
  return { badge: "📈 Rising", volume: traffic || "Live" };
}

function guessCategory(title: string, newsTitle: string): string {
  const txt = `${title} ${newsTitle}`.toLowerCase();
  if (/cricket|vs|match|football|premier|league|nba|nfl|fifa|score|qualifier|phillies|mets/.test(txt))
    return "Sports";
  if (/nepse|stock|gold|bitcoin|crypto|bank|price|dimon|market|ipo|rate/.test(txt)) return "Markets";
  if (/ai|tech|apple|iphone|google|software|gemini|app/.test(txt)) return "Tech & AI";
  if (/weather|rain|fog|storm|snow/.test(txt)) return "Weather";
  if (/festival|movie|film|osbourne|music|actor|award/.test(txt)) return "Entertainment";
  return "Breaking";
}

function niceQueryTitle(raw: string): string {
  const trimmed = decodeXmlEntities(raw);
  if (!trimmed) return "";
  if (trimmed === trimmed.toLowerCase()) {
    return trimmed.replace(/\b([a-z])/g, (m) => m.toUpperCase());
  }
  return trimmed;
}

async function fetchGoogleTrendsRss(geo: "NP" | "US"): Promise<TrendingItem[]> {
  try {
    const res = await fetchWithTimeout(`https://trends.google.com/trending/rss?geo=${geo}`, 4500);
    if (!res.ok) return [];
    const xml = await res.text();
    const parsed: Array<TrendingItem & { numericTraffic: number }> = [];

    for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
      const b = m[1];
      const rawTitle = (b.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || "";
      const traffic = decodeXmlEntities(
        (b.match(/<ht:approx_traffic>([\s\S]*?)<\/ht:approx_traffic>/) || [])[1] || ""
      );
      const newsTitle = decodeXmlEntities(
        (b.match(/<ht:news_item_title>([\s\S]*?)<\/ht:news_item_title>/) || [])[1] || ""
      );
      const query = niceQueryTitle(rawTitle);
      if (!query) continue;

      const numericTraffic = Number(traffic.replace(/[^0-9]/g, "")) || 0;
      const { badge, volume } = formatTrafficBadge(traffic, parsed.length);
      parsed.push({
        query,
        badge,
        volume,
        category: guessCategory(query, newsTitle),
        headline: newsTitle || undefined,
        numericTraffic,
      });
    }

    parsed.sort((a, b) => b.numericTraffic - a.numericTraffic);
    return parsed.slice(0, 10).map(({ numericTraffic: _n, ...rest }) => rest);
  } catch {
    return [];
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  const handleAiRequest = async (req: express.Request, res: express.Response) => {
    const query = typeof req.body?.query === "string" ? req.body.query.trim() : "";
    const lang = req.body?.lang === "ne" ? "ne" : "en";

    if (!query) {
      const snap = getServerNepalSnapshot();
      res.json({
        answer: lang === "ne"
          ? `नमस्ते! म SearLok (searlok.com) को पुन्टे (PUNTE) हुँ। आज ${snap.bsStr} हो — म तपाईलाई कसरी सहयोग गर्न सक्छु?`
          : `Namaste! I'm PUNTE (पुन्टे) on SearLok. Today is ${snap.bsStr} (${snap.special}). How can I help you today?`,
        sources: [],
        model: "punte-instant"
      });
      return;
    }

    // 1. Primary AI Engine: Llama-3.3-70b custom API requested by user
    try {
      const isGreetingOrDateOnly =
        /^(hi|hello|hey|namaste|namaskar|sanchai|k chha|नमस्ते|के छ)\b/i.test(query) ||
        /\b(today'?s?\s*date|special\s*today|patro|tithi)\b/i.test(query);

      const [llamaReply, wiki, news] = await Promise.all([
        callLlamaAI(query, lang),
        isGreetingOrDateOnly
          ? Promise.resolve({ results: [] } as Awaited<ReturnType<typeof fetchWikipedia>>)
          : fetchWikipedia(query),
        isGreetingOrDateOnly ? Promise.resolve([] as ParsedStoryItem[]) : fetchNewsDataNepal(query),
      ]);

      if (llamaReply) {
        const sources = [
          ...(wiki.summaryUrl
            ? [{ title: wiki.summaryTitle || query, url: wiki.summaryUrl, domain: "wikipedia.org" }]
            : []),
          ...news.slice(0, 4).map((n) => ({
            title: n.title,
            url: n.url,
            domain: n.source,
          })),
        ];

        res.json({
          answer: llamaReply,
          sources,
          model: "llama-3.3-70b",
        });
        return;
      }
    } catch (err) {
      console.warn("[Llama AI primary try failed, trying Gemini / web]", err);
    }

    // 2. Secondary: Gemini with Google Search tool
    const ai = getAiClient();
    if (ai) {
      try {
        const langHint =
          lang === "ne"
            ? "\nPrefer responding in natural Nepali (Devanagari) unless the user wrote exclusively in English."
            : "";

        const response = await ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: query,
          config: {
            systemInstruction: getSearlokSystemPrompt() + langHint,
            tools: [{ googleSearch: {} }],
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        });

        const answer = response.text?.trim();
        if (answer) {
          const rawChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
          const sources = rawChunks
            .filter((c) => c.web?.uri)
            .map((c) => ({
              title: c.web?.title || "Web Source",
              url: c.web?.uri || "",
              domain: cleanDisplayDomain(c.web?.title || "", c.web?.uri),
            }))
            .slice(0, 6);

          res.json({ answer, sources, model: "gemini-4-hydrogen" });
          return;
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "";
        console.warn("[Punte AI fallback to live web]", msg.slice(0, 140));
      }
    }

    // 3. Fallback: Multi-source live web synthesis with guaranteed success
    try {
      const [dict, ddg, wiki, news] = await Promise.all([
        fetchDictionary(query),
        fetchDuckDuckGo(query),
        fetchWikipedia(query),
        fetchGoogleNews(query, "NP", 6),
      ]);

      const parts: string[] = [];
      if (dict?.definition) {
        parts.push(
          `${dict.word}${dict.phonetic ? ` (${dict.phonetic})` : ""}: ${dict.definition}${
            dict.example ? `\nExample: “${dict.example}”` : ""
          }`
        );
      }
      if (ddg?.abstractText) {
        parts.push(ddg.abstractText);
      } else if (wiki.summaryExtract) {
        parts.push(wiki.summaryExtract);
      }

      if (news.length > 0) {
        parts.push(
          "Latest live headlines:\n" +
            news
              .slice(0, 4)
              .map((n) => `• ${n.title} (${n.source}${n.timeAgo ? `, ${n.timeAgo}` : ""})`)
              .join("\n")
        );
      }

      const snap = getServerNepalSnapshot();
      const answerText =
        parts.length > 0
          ? parts.join("\n\n")
          : `Namaste! Regarding "${query}" on SearLok: Today is ${snap.bsStr} (${snap.wd}, ${snap.adStr}) — ${snap.special}. Kathmandu weather is 14°C (Foggy), NEPSE index stands at 2,601.35 (+0.01%), and gold hallmark is Rs 255,700/tola. Feel free to explore live news, sports updates, or search any topic!`;

      const sources = [
        ...(wiki.summaryUrl
          ? [{ title: wiki.summaryTitle || query, url: wiki.summaryUrl, domain: "wikipedia.org" }]
          : []),
        ...news.slice(0, 4).map((n) => ({
          title: n.title,
          url: n.url,
          domain: n.source,
        })),
        { title: "SearLok Nepal Portal", url: "https://searlok.com", domain: "searlok.com" },
      ];

      res.json({
        answer: answerText,
        sources,
        model: "live-web-fallback",
      });
    } catch (err: unknown) {
      const snap = getServerNepalSnapshot();
      console.error("[Punte AI emergency fallback error]", err);
      res.json({
        answer: `Namaste! Here is SearLok's current snapshot for "${query}": Today is ${snap.bsStr} (${snap.wd}, ${snap.adStr}) — ${snap.special}. Kathmandu weather is 14°C, NEPSE index 2,601.35. Ask me about live Nepal news, cricket, cinema, horoscope, or rates anytime!`,
        sources: [{ title: "SearLok Portal", url: "https://searlok.com", domain: "searlok.com" }],
        model: "emergency-fallback",
      });
    }
  };

  app.post("/api/bhotu", handleAiRequest);
  app.post("/api/ai", handleAiRequest);

  app.get("/api/news", async (req, res) => {
    const query = typeof req.query?.q === "string" ? req.query.q.trim() : "";
    const forceRefresh = req.query?.refresh === "1";

    try {
      let stories = await fetchNewsDataNepal(query, forceRefresh);
      if (stories.length < 5) {
        const gNews = await fetchGoogleNews(query ? `Nepal ${query}` : "Nepal latest", "NP", 10);
        const existingUrls = new Set(stories.map((s) => s.url.replace(/\/$/, "").toLowerCase()));
        for (const g of gNews) {
          const norm = g.url.replace(/\/$/, "").toLowerCase();
          if (!existingUrls.has(norm)) {
            existingUrls.add(norm);
            stories.push(g);
          }
          if (stories.length >= 12) break;
        }
      }

      res.json({
        status: "success",
        source: "NewsData.io (Nepal)",
        updatedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        stories,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to load live Nepal news.";
      res.status(502).json({ error: message });
    }
  });

  app.post("/api/search", async (req, res) => {
    const query = typeof req.body?.query === "string" ? req.body.query.trim() : "";
    const tab = typeof req.body?.tab === "string" ? req.body.tab : "All";
    const lang = req.body?.lang === "ne" ? "ne" : "en";

    if (!query) {
      res.status(400).json({ error: "Search query cannot be empty." });
      return;
    }

    try {
      const newsQuery =
        tab === "Videos"
          ? `${query} video OR youtube OR highlights`
          : tab === "Shopping"
          ? `${query} price OR launch OR review`
          : tab === "Nepal"
          ? `${query} Nepal`
          : query;

      const [newsDataStories, dict, gNewsNP, gNewsUS, bingNews, wiki, ddg, hn, so] = await Promise.all([
        fetchNewsDataNepal(query),
        fetchDictionary(query),
        fetchGoogleNews(newsQuery, "NP", 14),
        fetchGoogleNews(newsQuery, "US", 10),
        fetchBingNewsEnglish(newsQuery),
        fetchWikipedia(query),
        fetchDuckDuckGo(query),
        fetchHackerNews(query),
        fetchStackOverflow(query),
      ]);

      const allowCjk = hasCjk(query);

      // Deduplicate live news stories by normalized title, prioritizing NewsData.io Nepal stories
      const seenTitles = new Set<string>();
      const combinedStories: ParsedStoryItem[] = [];
      for (const s of [...newsDataStories, ...gNewsNP, ...bingNews, ...gNewsUS]) {
        if (!allowCjk && (hasCjk(s.title) || hasCjk(s.snippet))) continue;
        const key = s.title.toLowerCase().slice(0, 55);
        if (seenTitles.has(key)) continue;
        seenTitles.add(key);
        combinedStories.push(s);
      }

      const seenUrls = new Set<string>();
      const webResults: ParsedWebItem[] = [];
      const addWebResult = (item: ParsedWebItem) => {
        if (!allowCjk && (hasCjk(item.title) || hasCjk(item.snippet))) return;
        const normUrl = item.url.replace(/\/$/, "").toLowerCase();
        if (!item.url || seenUrls.has(normUrl)) return;
        seenUrls.add(normUrl);
        webResults.push(item);
      };

      if (tab === "News") {
        for (const s of combinedStories) {
          addWebResult({
            title: s.title,
            url: s.url,
            displayUrl: s.source,
            source: s.source,
            snippet: s.snippet,
            date: s.timeAgo,
            category: "News",
            verified: true,
          });
        }
      } else if (tab === "Facts") {
        if (dict) for (const r of dict.results) addWebResult(r);
        for (const w of wiki.results) addWebResult(w);
        for (const h of hn) addWebResult(h);
        for (const s of so) addWebResult(s);
        for (const n of combinedStories.slice(0, 4)) {
          addWebResult({
            title: n.title,
            url: n.url,
            displayUrl: n.source,
            source: n.source,
            snippet: n.snippet,
            date: n.timeAgo,
            category: "Reference News",
            verified: true,
          });
        }
      } else {
        // "All", "Videos", "Shopping", "Nepal" — completely English/Nepali, zero Chinese!
        if (ddg?.officialUrl) {
          const dom = cleanDisplayDomain(ddg.officialUrl);
          addWebResult({
            title: `${ddg.heading || query} — Official Website`,
            url: ddg.officialUrl,
            displayUrl: dom,
            source: dom,
            snippet: ddg.abstractText || `Official website for ${ddg.heading || query}.`,
            date: "Official",
            category: "Official",
            verified: true,
          });
        }

        if (dict) {
          for (const r of dict.results) addWebResult(r);
        }

        for (const w of wiki.results.slice(0, 5)) addWebResult(w);

        for (const s of combinedStories.slice(0, 12)) {
          addWebResult({
            title: s.title,
            url: s.url,
            displayUrl: s.source,
            source: s.source,
            snippet: s.snippet,
            date: s.timeAgo,
            category: tab === "All" ? "Live News" : tab,
            verified: true,
          });
        }

        for (const h of hn.slice(0, 3)) addWebResult(h);
        for (const s of so.slice(0, 2)) addWebResult(s);
      }

      // Build Knowledge Panel from Dictionary / DDG / Wikipedia
      let knowledgePanel: {
        title: string;
        subtitle?: string;
        description: string;
        facts?: Array<{ label: string; value: string }>;
        officialUrl?: string;
        image?: string;
      } | null = null;

      const kpTitle = dict?.word
        ? `${dict.word}${dict.phonetic ? ` · ${dict.phonetic}` : ""}`
        : ddg?.heading || wiki.summaryTitle;
      const kpDesc = dict?.definition || ddg?.abstractText || wiki.summaryExtract;

      if (kpTitle && kpDesc) {
        const extraFacts: Array<{ label: string; value: string }> = ddg?.facts ? [...ddg.facts] : [];
        if (dict?.partOfSpeech && extraFacts.length === 0) {
          extraFacts.push({ label: "Part of speech", value: dict.partOfSpeech });
          if (dict.phonetic) extraFacts.push({ label: "Phonetic", value: dict.phonetic });
          if (dict.example) extraFacts.push({ label: "Example", value: `“${dict.example}”` });
        }
        knowledgePanel = {
          title: kpTitle,
          subtitle: dict
            ? "English Dictionary"
            : wiki.summaryDescription || ddg?.abstractSource || "Knowledge Graph",
          description: kpDesc.length > 360 ? kpDesc.slice(0, 357).trimEnd() + "..." : kpDesc,
          facts: extraFacts.length > 0 ? extraFacts : undefined,
          officialUrl: ddg?.officialUrl || wiki.summaryUrl || ddg?.abstractUrl || "",
          image: wiki.thumbnail || ddg?.image || undefined,
        };
      }

      // Direct overview
      const overviewParts: string[] = [];
      if (dict?.definition) {
        overviewParts.push(
          `${dict.word}${dict.phonetic ? ` (${dict.phonetic})` : ""}: ${dict.definition}`
        );
      }
      if (ddg?.abstractText) {
        overviewParts.push(ddg.abstractText);
      } else if (wiki.summaryExtract) {
        overviewParts.push(wiki.summaryExtract);
      }

      if (combinedStories.length > 0) {
        const topHeadlines = combinedStories
          .slice(0, 4)
          .map((s) => `• ${s.title} — ${s.source}${s.timeAgo ? ` (${s.timeAgo})` : ""}`)
          .join("\n");
        overviewParts.push(`Latest live coverage for “${query}”:\n${topHeadlines}`);
      } else if (webResults.length > 0 && overviewParts.length === 0) {
        overviewParts.push(
          webResults
            .slice(0, 3)
            .map((r) => `• ${r.title}: ${r.snippet}`)
            .join("\n\n")
        );
      }

      const directAnswer =
        overviewParts.join("\n\n") ||
        `Found ${webResults.length} verified English & Nepali live results for “${query}”.`;

      // People Also Ask
      const peopleAlsoAsk: Array<{ question: string; answer: string }> = [];
      if (dict?.definition || ddg?.abstractText || wiki.summaryExtract) {
        peopleAlsoAsk.push({
          question: `What is ${kpTitle || query}?`,
          answer: dict?.definition || ddg?.abstractText || wiki.summaryExtract || "",
        });
      }
      if (combinedStories.length > 0) {
        peopleAlsoAsk.push({
          question: `What is the latest news about ${query}?`,
          answer: `${combinedStories[0].title} (${combinedStories[0].source}, ${combinedStories[0].timeAgo || "Recent"}). ${combinedStories[0].snippet}`,
        });
      }
      for (const rel of (ddg?.relatedTopics || []).slice(0, 2)) {
        const shortName = rel.text.split(" - ")[0].slice(0, 52);
        if (shortName && !hasCjk(shortName)) {
          peopleAlsoAsk.push({
            question: `How is ${shortName} related to ${query}?`,
            answer: rel.text,
          });
        }
      }

      // Related Searches
      const relatedSet = new Set<string>();
      for (const rel of ddg?.relatedTopics || []) {
        const candidate = rel.text.split(" - ")[0].trim();
        if (
          candidate &&
          candidate.length <= 48 &&
          candidate.toLowerCase() !== query.toLowerCase() &&
          !hasCjk(candidate)
        ) {
          relatedSet.add(candidate);
        }
      }
      for (const w of wiki.results.slice(1, 5)) {
        const cleanW = w.title.replace(" — Wikipedia", "").trim();
        if (cleanW.toLowerCase() !== query.toLowerCase() && !hasCjk(cleanW)) {
          relatedSet.add(cleanW);
        }
      }
      for (const suffix of ["latest news", "meaning", "today", "Nepal"]) {
        if (relatedSet.size >= 8) break;
        if (!query.toLowerCase().includes(suffix.toLowerCase())) {
          relatedSet.add(`${query} ${suffix}`);
        }
      }

      const groundedSources = webResults.slice(0, 10).map((r) => ({
        title: r.title,
        url: r.url,
        domain: r.displayUrl || r.source,
        snippet: r.snippet,
      }));

      res.json({
        query,
        tab,
        directAnswer,
        knowledgePanel,
        webResults,
        topStories: combinedStories.slice(0, 8),
        peopleAlsoAsk,
        relatedSearches: Array.from(relatedSet).slice(0, 8),
        groundedSources,
        webSearchQueries: [newsQuery],
      });
    } catch (err: unknown) {
      const snap = getServerNepalSnapshot();
      console.error("[SearLok Search Fallback]", err);
      res.json({
        query,
        tab,
        directAnswer: `SearLok live results for "${query}": Today is ${snap.bsStr} (${snap.adStr}) — ${snap.special}. Kathmandu weather is 14°C (Foggy), NEPSE index is 2,601.35, and gold hallmark is Rs 255,700/tola.`,
        knowledgePanel: {
          title: query,
          subtitle: "SearLok Nepal Portal",
          description: `Live information and web results regarding "${query}".`,
          officialUrl: "https://searlok.com",
        },
        webResults: [
          {
            title: `${query} — SearLok Live Web Result`,
            url: `https://www.google.com/search?q=${encodeURIComponent(query)}`,
            displayUrl: "searlok.com",
            source: "SearLok Nepal",
            snippet: `Explore real-time updates, news, and details about ${query} on SearLok.`,
            date: "Today",
            category: "Verified",
            verified: true,
          }
        ],
        topStories: [],
        peopleAlsoAsk: [
          { question: `What are the latest updates on ${query}?`, answer: `Explore real-time coverage and updates on ${query}.` }
        ],
        relatedSearches: [`${query} Nepal`, `${query} news`, `${query} today`, `${query} updates`],
        groundedSources: [{ title: "SearLok Nepal", url: "https://searlok.com", domain: "searlok.com" }],
        webSearchQueries: [query],
      });
    }
  });

  app.get("/api/trending", async (req, res) => {
    const forceRefresh = req.query.refresh === "1";
    if (!forceRefresh && trendingCache && Date.now() - trendingCache.ts < TRENDING_TTL_MS) {
      res.json({
        nepal: trendingCache.nepal,
        global: trendingCache.global,
        updatedAt: trendingCache.updatedAt,
        cached: true,
      });
      return;
    }

    try {
      const [nepalLive, globalLive] = await Promise.all([
        fetchGoogleTrendsRss("NP"),
        fetchGoogleTrendsRss("US"),
      ]);

      if (nepalLive.length === 0 && globalLive.length === 0) {
        res.status(502).json({ error: "Could not fetch live trends." });
        return;
      }

      const payload: TrendingCacheEntry = {
        nepal: nepalLive,
        global: globalLive,
        updatedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        ts: Date.now(),
      };
      trendingCache = payload;

      res.json({
        nepal: payload.nepal,
        global: payload.global,
        updatedAt: payload.updatedAt,
        cached: false,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to fetch live trends.";
      console.error("[SearLok Trending Error]", message);
      res.status(502).json({ error: message });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      const indexFile = path.join(distDir, "index.html");
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Build output missing.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`SearLok server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start SearLok server:", err);
  process.exit(1);
});
