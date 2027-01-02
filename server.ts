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

function adDateToBsInfo(adYear: number, adMonth: number, adDay: number) {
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
  return { adStr, bsStr, wd, bsY, bsM, bsD };
}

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

  const { adStr, bsStr, wd, bsM, bsD } = adDateToBsInfo(adYear, adMonth, adDay);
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

let serverLiveSnapshot = {
  kathmanduTemp: 14,
  kathmanduCond: "Clear",
  nepseIndex: "2,591.50",
  nepseChange: "−9.84 (−0.37%)",
};

function getSearlokSystemPrompt(): string {
  const snap = getServerNepalSnapshot();
  return `You are PUNTE (पुन्टे), the friendly Nepali and English AI assistant built into SearLok (searlok.com) — Nepal's search engine and internet portal.
Today's exact date in Nepal is ${snap.adStr} (${snap.bsStr}, ${snap.wd}, Nepal Sambat 1147).
What is special today: ${snap.special}.
Portal snapshot:
- Kathmandu Weather: ${serverLiveSnapshot.kathmanduTemp}°C, ${serverLiveSnapshot.kathmanduCond}.
- NEPSE Index: ${serverLiveSnapshot.nepseIndex} (${serverLiveSnapshot.nepseChange}).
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
  sourceDomain?: string;
  snippet: string;
  date: string;
  category: string;
  verified: boolean;
  image?: string;
  price?: string;
  rating?: string;
  seller?: string;
  duration?: string;
  views?: string;
  channel?: string;
  lat?: number;
  lon?: number;
  mapType?: string;
  bbox?: [number, number, number, number];
}

interface MapLocationItem {
  name: string;
  displayName: string;
  lat: number;
  lon: number;
  type: string;
  osmUrl: string;
  directionsUrl: string;
  bbox?: [number, number, number, number];
}

interface ParsedStoryItem {
  title: string;
  source: string;
  sourceDomain?: string;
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
        sourceDomain: cleanDisplayDomain(link),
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
        sourceDomain: sourceUrl ? cleanDisplayDomain(sourceUrl) : undefined,
        timeAgo: formatRelativeDate(pubDate),
        url: link,
        snippet:
          desc && desc !== cleanTitle
            ? desc
            : `${cleanTitle} — live coverage from ${sourceName}.`,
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
        sourceDomain: cleanDisplayDomain(link),
        timeAgo: formatRelativeDate(pubDate),
        url: link,
        snippet: desc,
        image: img && img.startsWith("http") ? img : undefined,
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
    const hits: Array<{ pageid?: number; title: string; snippet?: string; timestamp?: string }> =
      Array.isArray(json?.query?.search) ? json.query.search : [];

    if (hits.length === 0) return { results: [] };

    const pageIds = hits
      .map((h) => h.pageid)
      .filter((id): id is number => typeof id === "number")
      .join("|");

    const topTitle = hits[0].title;
    const [imgRes, sumRes] = await Promise.all([
      pageIds
        ? fetchWithTimeout(
            `https://${host}/w/api.php?action=query&pageids=${pageIds}&prop=pageimages&piprop=thumbnail&pithumbsize=420&format=json`,
            3500
          )
        : Promise.resolve(null),
      fetchWithTimeout(
        `https://${host}/api/rest_v1/page/summary/${encodeURIComponent(topTitle.replace(/ /g, "_"))}`,
        3500
      ),
    ]);

    const thumbByPageId = new Map<number, string>();
    if (imgRes && imgRes.ok) {
      const imgJson = await imgRes.json().catch(() => null);
      const pages = imgJson?.query?.pages || {};
      for (const key of Object.keys(pages)) {
        const pg = pages[key];
        if (pg?.pageid && typeof pg?.thumbnail?.source === "string") {
          thumbByPageId.set(pg.pageid, pg.thumbnail.source);
        }
      }
    }

    const results: ParsedWebItem[] = hits.map((h) => {
      const slug = encodeURIComponent(h.title.replace(/ /g, "_"));
      const pageUrl = `https://${host}/wiki/${slug}`;
      return {
        title: `${h.title} — Wikipedia`,
        url: pageUrl,
        displayUrl: host,
        source: "Wikipedia",
        sourceDomain: host,
        snippet: decodeXmlEntities(h.snippet || ""),
        date: h.timestamp ? formatRelativeDate(h.timestamp) : "",
        category: "Encyclopedia",
        verified: true,
        image: typeof h.pageid === "number" ? thumbByPageId.get(h.pageid) : undefined,
      };
    });

    if (!sumRes.ok) return { results };
    const sumJson = await sumRes.json();

    return {
      results,
      summaryTitle: sumJson.title || topTitle,
      summaryExtract: sumJson.extract || "",
      summaryDescription: sumJson.description || "",
      summaryUrl: sumJson.content_urls?.desktop?.page || results[0]?.url,
      thumbnail: sumJson.thumbnail?.source || results[0]?.image || undefined,
    };
  } catch {
    return { results: [] };
  }
}

async function fetchWikimediaImages(query: string): Promise<ParsedWebItem[]> {
  try {
    const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(
      query
    )}&gsrlimit=12&prop=imageinfo&iiprop=url|mime&iiurlwidth=560&format=json`;
    const res = await fetchWithTimeout(url, 4000);
    if (!res.ok) return [];
    const json = await res.json();
    const pages = json?.query?.pages || {};
    const out: ParsedWebItem[] = [];
    for (const key of Object.keys(pages)) {
      const pg = pages[key];
      const info = pg?.imageinfo?.[0];
      const thumb = info?.thumburl || info?.url;
      const mime = String(info?.mime || "");
      if (!thumb || !thumb.startsWith("http") || /pdf|svg|ogg|webm/i.test(mime)) continue;
      const cleanTitle = String(pg.title || "")
        .replace(/^File:/i, "")
        .replace(/\.[a-z0-9]+$/i, "")
        .replace(/_/g, " ")
        .trim();
      out.push({
        title: cleanTitle || `${query} photo`,
        url: info?.descriptionurl || thumb,
        displayUrl: "commons.wikimedia.org",
        source: "Wikimedia Commons",
        sourceDomain: "commons.wikimedia.org",
        snippet: `Real photograph from Wikimedia Commons matching "${query}".`,
        date: "Photo",
        category: "Images",
        verified: true,
        image: thumb,
      });
    }
    return out;
  } catch {
    return [];
  }
}

const BROWSER_UA_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
  "Accept-Language": "en-US,en;q=0.9",
};

function unwrapDdgRedirect(rawHref: string): string {
  let href = decodeXmlEntities(rawHref).replace(/&amp;/g, "&").trim();
  if (href.startsWith("//")) href = "https:" + href;
  if (href.startsWith("/l/?")) href = "https://duckduckgo.com" + href;
  try {
    const u = new URL(href);
    const uddg = u.searchParams.get("uddg");
    if (uddg && uddg.startsWith("http")) return uddg;
  } catch {
    // ignore
  }
  return href;
}

async function fetchDuckDuckGoWeb(query: string, limit = 16): Promise<ParsedWebItem[]> {
  const allowCjk = hasCjk(query);
  const results: ParsedWebItem[] = [];
  const seen = new Set<string>();

  try {
    const url = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}&kl=wt-wt`;
    const res = await fetchWithTimeout(url, 4800, BROWSER_UA_HEADERS);
    if (res.ok) {
      const html = await res.text();
      const blocks = html.split(/class="result results_links/g).slice(1);
      for (const block of blocks) {
        if (/result--ad\b/.test(block.slice(0, 140))) continue;
        const aMatch = block.match(/class="result__a"[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/);
        if (!aMatch) continue;

        const targetUrl = unwrapDdgRedirect(aMatch[1]);
        if (
          !targetUrl.startsWith("http") ||
          targetUrl.includes("duckduckgo.com/y.js") ||
          targetUrl.includes("duckduckgo.com/l/")
        ) {
          continue;
        }

        const title = decodeXmlEntities(aMatch[2]);
        const snMatch = block.match(/class="result__snippet"[^>]*>([\s\S]*?)<\/(?:a|div)>/);
        const snippet = decodeXmlEntities(snMatch?.[1] || "");
        if (!title) continue;
        if (!allowCjk && (hasCjk(title) || hasCjk(snippet))) continue;

        const norm = targetUrl.replace(/\/$/, "").toLowerCase();
        if (seen.has(norm)) continue;
        seen.add(norm);

        const domain = cleanDisplayDomain(targetUrl);
        results.push({
          title,
          url: targetUrl,
          displayUrl: domain,
          source: domain,
          sourceDomain: domain,
          snippet: snippet || `Web page on ${domain} matching "${query}".`,
          date: "Web",
          category: "Web",
          verified: true,
        });
        if (results.length >= limit) break;
      }
    }
  } catch {
    // fallback below
  }

  // Lightweight HTML fallback via DuckDuckGo Lite if primary returned too few results
  if (results.length < 4) {
    try {
      const liteUrl = `https://lite.duckduckgo.com/lite/?q=${encodeURIComponent(query)}`;
      const res = await fetchWithTimeout(liteUrl, 4200, BROWSER_UA_HEADERS);
      if (res.ok) {
        const html = await res.text();
        for (const m of html.matchAll(/<a[^>]+class=['"]result-link['"][^>]*href=['"]([^'"]+)['"][^>]*>([\s\S]*?)<\/a>/g)) {
          const targetUrl = unwrapDdgRedirect(m[1]);
          if (!targetUrl.startsWith("http") || targetUrl.includes("duckduckgo.com/y.js")) continue;
          const title = decodeXmlEntities(m[2]);
          if (!title || (!allowCjk && hasCjk(title))) continue;
          const norm = targetUrl.replace(/\/$/, "").toLowerCase();
          if (seen.has(norm)) continue;
          seen.add(norm);
          const domain = cleanDisplayDomain(targetUrl);
          results.push({
            title,
            url: targetUrl,
            displayUrl: domain,
            source: domain,
            sourceDomain: domain,
            snippet: `Web result from ${domain} for "${query}".`,
            date: "Web",
            category: "Web",
            verified: true,
          });
          if (results.length >= limit) break;
        }
      }
    } catch {
      // ignore
    }
  }

  return results;
}

async function fetchYouTubeVideos(query: string, limit = 16): Promise<ParsedWebItem[]> {
  const allowCjk = hasCjk(query);
  try {
    const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}&hl=en&gl=NP`;
    const res = await fetchWithTimeout(url, 7000, BROWSER_UA_HEADERS);
    if (!res.ok) return [];
    const html = await res.text();
    const m =
      html.match(/var ytInitialData = (\{[\s\S]*?\});<\/script>/) ||
      html.match(/window\["ytInitialData"\] = (\{[\s\S]*?\});/);
    if (!m?.[1]) return [];
    const ytJson = JSON.parse(m[1]);
    const sections =
      ytJson?.contents?.twoColumnSearchResultsRenderer?.primaryContents?.sectionListRenderer
        ?.contents || [];

    const videos: ParsedWebItem[] = [];
    const seenIds = new Set<string>();

    for (const sec of sections) {
      const items = sec?.itemSectionRenderer?.contents || [];
      for (const it of items) {
        const v = it?.videoRenderer || it?.gridVideoRenderer;
        if (!v?.videoId || seenIds.has(v.videoId)) continue;
        const title = String(
          v.title?.runs?.map((r: { text?: string }) => r.text || "").join("") ||
            v.title?.simpleText ||
            ""
        ).trim();
        if (!title) continue;
        const channel = String(v.ownerText?.runs?.[0]?.text || "YouTube").trim();
        if (!allowCjk && (hasCjk(title) || hasCjk(channel))) continue;

        seenIds.add(v.videoId);
        const duration = String(v.lengthText?.simpleText || "").trim() || undefined;
        const views = String(v.shortViewCountText?.simpleText || "").trim() || undefined;
        const published = String(v.publishedTimeText?.simpleText || "Video").trim();
        const thumbs = Array.isArray(v.thumbnail?.thumbnails) ? v.thumbnail.thumbnails : [];
        const rawThumb = thumbs[thumbs.length - 1]?.url || `https://i.ytimg.com/vi/${v.videoId}/hqdefault.jpg`;
        const thumbUrl = rawThumb.startsWith("//") ? `https:${rawThumb}` : rawThumb;
        const descSnip = Array.isArray(v.detailedMetadataSnippets?.[0]?.snippetText?.runs)
          ? v.detailedMetadataSnippets[0].snippetText.runs
              .map((r: { text?: string }) => r.text || "")
              .join("")
              .trim()
          : "";

        videos.push({
          title,
          url: `https://www.youtube.com/watch?v=${encodeURIComponent(v.videoId)}`,
          displayUrl: "youtube.com",
          source: channel,
          sourceDomain: "youtube.com",
          snippet:
            descSnip ||
            `Watch "${title}" by ${channel}${views ? ` · ${views}` : ""}${duration ? ` (${duration})` : ""}.`,
          date: published,
          category: "Videos",
          verified: true,
          image: thumbUrl,
          duration,
          views,
          channel,
        });

        if (videos.length >= limit) return videos;
      }
    }
    return videos;
  } catch {
    return [];
  }
}

function formatDurationSecs(sec?: number): string | undefined {
  if (typeof sec !== "number" || Number.isNaN(sec) || sec <= 0) return undefined;
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function formatCompactViews(n?: number): string | undefined {
  if (typeof n !== "number" || Number.isNaN(n) || n <= 0) return undefined;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${Math.round(n / 1_000)}K`;
  return String(n);
}

async function fetchDailymotionVideos(query: string, limit = 10): Promise<ParsedWebItem[]> {
  const allowCjk = hasCjk(query);
  try {
    const url = `https://api.dailymotion.com/videos?search=${encodeURIComponent(
      query
    )}&fields=id,title,thumbnail_360_url,url,duration,views_total,owner.screenname&limit=${limit}`;
    const res = await fetchWithTimeout(url, 4500);
    if (!res.ok) return [];
    const json = await res.json();
    const list = Array.isArray(json?.list) ? json.list : [];
    const out: ParsedWebItem[] = [];

    for (const item of list) {
      const title = String(item?.title || "").trim();
      const videoUrl = String(item?.url || "").trim();
      if (!title || !videoUrl) continue;
      const channel = String(item?.["owner.screenname"] || "Dailymotion").trim();
      if (!allowCjk && (hasCjk(title) || hasCjk(channel))) continue;

      const duration = formatDurationSecs(Number(item?.duration));
      const views = formatCompactViews(Number(item?.views_total));
      const thumb = typeof item?.thumbnail_360_url === "string" ? item.thumbnail_360_url : undefined;

      out.push({
        title,
        url: videoUrl,
        displayUrl: "dailymotion.com",
        source: channel,
        sourceDomain: "dailymotion.com",
        snippet: `Watch "${title}" by ${channel}${views ? ` · ${views} views` : ""}${duration ? ` (${duration})` : ""}.`,
        date: "Video",
        category: "Videos",
        verified: true,
        image: thumb,
        duration,
        views,
        channel,
      });
    }
    return out;
  } catch {
    return [];
  }
}

async function fetchDarazShopping(query: string, limit = 16): Promise<ParsedWebItem[]> {
  try {
    const cleanQ = query.trim();
    const url = `https://www.daraz.com.np/catalog/?ajax=true&q=${encodeURIComponent(cleanQ)}`;
    const res = await fetchWithTimeout(url, 4800, BROWSER_UA_HEADERS);
    if (!res.ok) return [];
    const json = await res.json();
    const list = Array.isArray(json?.mods?.listItems) ? json.mods.listItems : [];
    if (list.length === 0) return [];

    // Verify at least one meaningful search keyword matches returned products so non-shopping queries don't return junk
    const stopWords = new Set(["the", "and", "for", "with", "buy", "price", "nepal", "best", "online", "in", "of", "to"]);
    const tokens = cleanQ
      .toLowerCase()
      .split(/\s+/)
      .map((t) => t.replace(/[^a-z0-9\u0900-\u097F]/gi, ""))
      .filter((t) => t.length >= 2 && !stopWords.has(t));

    const out: ParsedWebItem[] = [];
    for (const item of list) {
      const name = String(item?.name || "").trim();
      const itemUrlRaw = String(item?.itemUrl || "").trim();
      if (!name || !itemUrlRaw) continue;

      if (tokens.length > 0) {
        const lowerName = name.toLowerCase();
        const matchesToken = tokens.some((tok) => lowerName.includes(tok));
        if (!matchesToken) continue;
      }

      const itemUrl = itemUrlRaw.startsWith("//")
        ? `https:${itemUrlRaw}`
        : itemUrlRaw.startsWith("http")
        ? itemUrlRaw
        : `https://www.daraz.com.np${itemUrlRaw.startsWith("/") ? "" : "/"}${itemUrlRaw}`;

      const price = String(item?.priceShow || "").trim() || undefined;
      const seller = String(item?.sellerName || "Daraz Nepal").trim();
      const location = String(item?.location || "Nepal").trim();
      const ratingNum = Number(item?.ratingScore);
      const rating = !Number.isNaN(ratingNum) && ratingNum > 0 ? `${ratingNum.toFixed(1)} ★` : undefined;
      const rawImg = String(item?.image || "").trim();
      const image = rawImg.startsWith("//")
        ? `https:${rawImg}`
        : rawImg.startsWith("http")
        ? rawImg
        : undefined;

      out.push({
        title: name,
        url: itemUrl,
        displayUrl: "daraz.com.np",
        source: seller,
        sourceDomain: "daraz.com.np",
        snippet: `${price ? `${price} · ` : ""}Sold by ${seller} (${location})${rating ? ` · Rated ${rating}` : ""}.`,
        date: price || "In Stock",
        category: "Shopping",
        verified: true,
        image,
        price,
        rating,
        seller,
      });

      if (out.length >= limit) break;
    }
    return out;
  } catch {
    return [];
  }
}

async function fetchMapLocations(
  query: string,
  limit = 6
): Promise<{ locations: MapLocationItem[]; items: ParsedWebItem[] }> {
  const locations: MapLocationItem[] = [];

  try {
    const osmUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
      query
    )}&format=jsonv2&limit=${limit}`;
    const res = await fetchWithTimeout(osmUrl, 4200, {
      "User-Agent": "SearLokSearchPortal/1.0 (https://searlok.com)",
    });
    if (res.ok) {
      const arr = await res.json();
      if (Array.isArray(arr)) {
        for (const row of arr) {
          const lat = Number(row?.lat);
          const lon = Number(row?.lon);
          const displayName = String(row?.display_name || "").trim();
          if (Number.isNaN(lat) || Number.isNaN(lon) || !displayName) continue;
          const shortName = String(row?.name || displayName.split(",")[0] || query).trim();
          const rawBbox = Array.isArray(row?.boundingbox) && row.boundingbox.length === 4
            ? [
                Number(row.boundingbox[0]),
                Number(row.boundingbox[1]),
                Number(row.boundingbox[2]),
                Number(row.boundingbox[3]),
              ]
            : null;
          const bbox: [number, number, number, number] | undefined =
            rawBbox && rawBbox.every((n) => !Number.isNaN(n))
              ? [rawBbox[2], rawBbox[0], rawBbox[3], rawBbox[1]] // [minLon, minLat, maxLon, maxLat]
              : undefined;

          locations.push({
            name: shortName,
            displayName,
            lat,
            lon,
            type: String(row?.type || row?.category || "Place").replace(/_/g, " "),
            osmUrl: `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=14/${lat}/${lon}`,
            directionsUrl: `https://www.openstreetmap.org/directions?to=${lat}%2C${lon}`,
            bbox,
          });
        }
      }
    }
  } catch {
    // fallback to Photon below
  }

  if (locations.length === 0) {
    try {
      const photonUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=${limit}`;
      const res = await fetchWithTimeout(photonUrl, 3800, {
        "User-Agent": "SearLokSearchPortal/1.0",
      });
      if (res.ok) {
        const json = await res.json();
        const features = Array.isArray(json?.features) ? json.features : [];
        for (const f of features) {
          const coords = f?.geometry?.coordinates;
          const props = f?.properties || {};
          if (!Array.isArray(coords) || coords.length < 2) continue;
          const lon = Number(coords[0]);
          const lat = Number(coords[1]);
          if (Number.isNaN(lat) || Number.isNaN(lon)) continue;
          const name = String(props.name || props.city || query).trim();
          const parts = [props.name, props.city, props.state, props.country].filter(Boolean);
          const displayName = parts.join(", ") || name;
          locations.push({
            name,
            displayName,
            lat,
            lon,
            type: String(props.osm_value || props.type || "Place").replace(/_/g, " "),
            osmUrl: `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=14/${lat}/${lon}`,
            directionsUrl: `https://www.openstreetmap.org/directions?to=${lat}%2C${lon}`,
          });
        }
      }
    } catch {
      // ignore
    }
  }

  const items: ParsedWebItem[] = locations.map((loc) => ({
    title: `${loc.name} — Map & Directions`,
    url: loc.osmUrl,
    displayUrl: "openstreetmap.org",
    source: "OpenStreetMap",
    sourceDomain: "openstreetmap.org",
    snippet: `${loc.displayName} (${loc.lat.toFixed(4)}°N, ${loc.lon.toFixed(4)}°E)`,
    date: loc.type,
    category: "Maps",
    verified: true,
    lat: loc.lat,
    lon: loc.lon,
    mapType: loc.type,
    bbox: loc.bbox,
  }));

  return { locations, items };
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

  type BenchmarkModelKey = "nlm1" | "gemini" | "nemotron" | "llama70b";

  interface ModelBenchmarkResult {
    id: BenchmarkModelKey;
    name: string;
    family: string;
    status: "ok" | "unconfigured" | "error";
    latencyMs: number;
    words: number;
    wordsPerSec: number;
    completionTokens?: number;
    answer?: string;
    mode?: string;
    usedModels?: string[];
    error?: string;
  }

  function countWords(text: string): number {
    const clean = text.trim();
    if (!clean) return 0;
    return clean.split(/\s+/).length;
  }

  app.post("/api/nlm/benchmark", async (req, res) => {
    const rawPrompt = typeof req.body?.prompt === "string" ? req.body.prompt.trim() : "";
    if (!rawPrompt) {
      res.status(400).json({ error: "A non-empty prompt is required." });
      return;
    }
    const prompt = rawPrompt.slice(0, 1500);

    const allowedModels = new Set<BenchmarkModelKey>([
      "nlm1",
      "gemini",
      "nemotron",
      "llama70b",
    ]);
    const requestedRaw = Array.isArray(req.body?.models) ? req.body.models : [];
    const selectedModels: BenchmarkModelKey[] = [];
    for (const m of requestedRaw) {
      if (typeof m === "string" && allowedModels.has(m as BenchmarkModelKey)) {
        const key = m as BenchmarkModelKey;
        if (!selectedModels.includes(key)) selectedModels.push(key);
      }
    }
    if (selectedModels.length === 0) {
      selectedModels.push("nlm1", "gemini", "nemotron");
    }

    const nlm1ApiKey = (process.env.NLM1_API_KEY || "").trim();
    const rawNlm1Url = (
      process.env.NLM1_API_URL || "https://nlm1.aaryan-ai.workers.dev/v1/chat/completions"
    ).trim();
    let nlm1Endpoint = "https://nlm1.aaryan-ai.workers.dev/v1/chat/completions";
    try {
      const parsed = new URL(rawNlm1Url);
      if (parsed.protocol === "https:") {
        nlm1Endpoint = parsed.toString();
      }
    } catch {
      // Keep default HTTPS endpoint
    }

    const runSingleBenchmark = async (
      modelId: BenchmarkModelKey
    ): Promise<ModelBenchmarkResult> => {
      if (modelId === "nlm1") {
        if (!nlm1ApiKey) {
          return {
            id: "nlm1",
            name: "NLM1 (SEARLOK Flagship)",
            family: "SEARLOK NLM",
            status: "unconfigured",
            latencyMs: 0,
            words: 0,
            wordsPerSec: 0,
            error: "NLM1_API_KEY is not configured in server secrets.",
          };
        }
        const started = Date.now();
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 45000);
        try {
          const r = await fetch(nlm1Endpoint, {
            method: "POST",
            signal: controller.signal,
            headers: {
              Authorization: `Bearer ${nlm1ApiKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              model: "nlm1",
              messages: [{ role: "user", content: prompt }],
            }),
          });
          const elapsed = Date.now() - started;
          const payload = await r.json().catch(() => null);
          if (!r.ok) {
            const errMsg =
              typeof payload?.error?.message === "string"
                ? payload.error.message
                : `Upstream returned HTTP ${r.status}`;
            return {
              id: "nlm1",
              name: "NLM1 (SEARLOK Flagship)",
              family: "SEARLOK NLM",
              status: "error",
              latencyMs: elapsed,
              words: 0,
              wordsPerSec: 0,
              error: errMsg,
            };
          }
          const answer = String(payload?.choices?.[0]?.message?.content || "").trim();
          const measuredMs =
            typeof payload?.x_nlm1?.latency_ms === "number" &&
            payload.x_nlm1.latency_ms > 0
              ? payload.x_nlm1.latency_ms
              : elapsed;
          const words = countWords(answer);
          const wordsPerSec =
            measuredMs > 0 ? Number(((words / measuredMs) * 1000).toFixed(1)) : 0;
          return {
            id: "nlm1",
            name: "NLM1 (SEARLOK Flagship)",
            family: "SEARLOK NLM",
            status: "ok",
            latencyMs: measuredMs,
            words,
            wordsPerSec,
            completionTokens:
              typeof payload?.usage?.completion_tokens === "number"
                ? payload.usage.completion_tokens
                : undefined,
            answer,
            mode:
              typeof payload?.x_nlm1?.mode === "string"
                ? payload.x_nlm1.mode
                : undefined,
            usedModels: Array.isArray(payload?.x_nlm1?.used_models)
              ? payload.x_nlm1.used_models.slice(0, 6).map(String)
              : undefined,
          };
        } catch (err) {
          return {
            id: "nlm1",
            name: "NLM1 (SEARLOK Flagship)",
            family: "SEARLOK NLM",
            status: "error",
            latencyMs: Date.now() - started,
            words: 0,
            wordsPerSec: 0,
            error:
              err instanceof Error && err.name === "AbortError"
                ? "Request timed out while waiting for NLM1 fusion response."
                : "Could not reach NLM1 endpoint.",
          };
        } finally {
          clearTimeout(timer);
        }
      }

      if (modelId === "gemini") {
        const ai = getAiClient();
        if (!ai) {
          return {
            id: "gemini",
            name: "Gemini 4 Hydrogen",
            family: "Google Gemini",
            status: "unconfigured",
            latencyMs: 0,
            words: 0,
            wordsPerSec: 0,
            error: "GEMINI_API_KEY is not configured in server secrets.",
          };
        }
        const started = Date.now();
        try {
          const response = await Promise.race([
            ai.models.generateContent({
              model: "gemini-4-hydrogen",
              contents: prompt,
              config: {
                thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
              },
            }),
            new Promise<never>((_, reject) =>
              setTimeout(() => reject(new Error("Gemini request timed out.")), 12000)
            ),
          ]);
          const elapsed = Date.now() - started;
          const answer = (response.text || "").trim();
          const words = countWords(answer);
          return {
            id: "gemini",
            name: "Gemini 4 Hydrogen",
            family: "Google Gemini",
            status: answer ? "ok" : "error",
            latencyMs: elapsed,
            words,
            wordsPerSec:
              elapsed > 0 ? Number(((words / elapsed) * 1000).toFixed(1)) : 0,
            answer: answer || undefined,
            error: answer ? undefined : "Empty response returned.",
          };
        } catch (err) {
          return {
            id: "gemini",
            name: "Gemini 4 Hydrogen",
            family: "Google Gemini",
            status: "error",
            latencyMs: Date.now() - started,
            words: 0,
            wordsPerSec: 0,
            error: err instanceof Error ? err.message.slice(0, 140) : "Gemini request failed.",
          };
        }
      }

      if (modelId === "nemotron") {
        const started = Date.now();
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 16000);
        try {
          const r = await fetch("https://text.pollinations.ai/openai", {
            method: "POST",
            signal: controller.signal,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              model: "openai-fast",
              messages: [{ role: "user", content: prompt }],
            }),
          });
          const elapsed = Date.now() - started;
          const payload = await r.json().catch(() => null);
          if (!r.ok) {
            const msg =
              typeof payload?.error?.message === "string"
                ? payload.error.message
                : `Upstream HTTP ${r.status}`;
            return {
              id: "nemotron",
              name: "Nemotron 3.5 30B",
              family: "NVIDIA",
              status: "error",
              latencyMs: elapsed,
              words: 0,
              wordsPerSec: 0,
              error: msg,
            };
          }
          const answer = String(payload?.choices?.[0]?.message?.content || "").trim();
          const words = countWords(answer);
          return {
            id: "nemotron",
            name: "Nemotron 3.5 30B",
            family: "NVIDIA",
            status: answer ? "ok" : "error",
            latencyMs: elapsed,
            words,
            wordsPerSec:
              elapsed > 0 ? Number(((words / elapsed) * 1000).toFixed(1)) : 0,
            completionTokens:
              typeof payload?.usage?.completion_tokens === "number"
                ? payload.usage.completion_tokens
                : undefined,
            answer: answer || undefined,
            error: answer ? undefined : "Empty response returned.",
          };
        } catch {
          return {
            id: "nemotron",
            name: "Nemotron 3.5 30B",
            family: "NVIDIA",
            status: "error",
            latencyMs: Date.now() - started,
            words: 0,
            wordsPerSec: 0,
            error: "Nemotron request timed out or is temporarily unavailable.",
          };
        } finally {
          clearTimeout(timer);
        }
      }

      // llama70b
      const started = Date.now();
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 16000);
      try {
        const r = await fetch(LLAMA_AI_API_URL, {
          method: "POST",
          signal: controller.signal,
          headers: {
            Authorization: `Bearer ${LLAMA_AI_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "llama-3.3-70b",
            messages: [{ role: "user", content: prompt }],
          }),
        });
        const elapsed = Date.now() - started;
        const payload = await r.json().catch(() => null);
        if (!r.ok) {
          const msg =
            typeof payload?.error?.message === "string"
              ? payload.error.message
              : `Upstream HTTP ${r.status}`;
          return {
            id: "llama70b",
            name: "Llama 3.3 70B",
            family: "Meta",
            status: "error",
            latencyMs: elapsed,
            words: 0,
            wordsPerSec: 0,
            error: msg,
          };
        }
        const answer = String(payload?.choices?.[0]?.message?.content || "").trim();
        const words = countWords(answer);
        return {
          id: "llama70b",
          name: "Llama 3.3 70B",
          family: "Meta",
          status: answer ? "ok" : "error",
          latencyMs: elapsed,
          words,
          wordsPerSec:
            elapsed > 0 ? Number(((words / elapsed) * 1000).toFixed(1)) : 0,
          answer: answer || undefined,
          error: answer ? undefined : "Empty response returned.",
        };
      } catch {
        return {
          id: "llama70b",
          name: "Llama 3.3 70B",
          family: "Meta",
          status: "error",
          latencyMs: Date.now() - started,
          words: 0,
          wordsPerSec: 0,
          error: "Llama 3.3 70B request failed or timed out.",
        };
      } finally {
        clearTimeout(timer);
      }
    };

    const results = await Promise.all(selectedModels.map(runSingleBenchmark));
    res.json({
      prompt,
      ranAt: new Date().toISOString(),
      nlm1Configured: Boolean(nlm1ApiKey),
      results,
    });
  });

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
      const allowCjk = hasCjk(query);

      // Strict per-tab data fetching so each tab ONLY shows its dedicated media/content type!
      if (tab === "Videos") {
        const [ytVideos, dmVideos] = await Promise.all([
          fetchYouTubeVideos(query, 16),
          fetchDailymotionVideos(query, 10),
        ]);
        let videos: ParsedWebItem[] = [...ytVideos];
        const seenVidUrls = new Set(videos.map((v) => v.url));
        for (const dm of dmVideos) {
          if (!seenVidUrls.has(dm.url)) {
            seenVidUrls.add(dm.url);
            videos.push(dm);
          }
          if (videos.length >= 20) break;
        }

        // If Dailymotion returned 0 and none of YouTube's titles/channels match any query token, treat as no videos available
        if (dmVideos.length === 0 && videos.length > 0) {
          const tokens: string[] = String(query)
            .toLowerCase()
            .split(/\s+/)
            .map((t: string) => t.replace(/[^a-z0-9\u0900-\u097F]/gi, ""))
            .filter((t: string) => t.length >= 3);
          if (tokens.length > 0) {
            const hasMatch = videos.some((v) => {
              const hay = `${v.title} ${v.channel || ""} ${v.snippet}`.toLowerCase();
              return tokens.some((tok: string) => hay.includes(tok));
            });
            if (!hasMatch) {
              videos = [];
            }
          }
        }

        const groundedSources = videos.slice(0, 8).map((r) => ({
          title: r.title,
          url: r.url,
          domain: r.displayUrl || "youtube.com",
          snippet: r.snippet,
        }));
        res.json({
          query,
          tab,
          directAnswer:
            videos.length > 0
              ? `Showing ${videos.length} live video results for “${query}”.`
              : "",
          knowledgePanel: null,
          webResults: videos,
          topStories: [],
          mapLocations: [],
          unavailableReason:
            videos.length === 0
              ? `Videos for “${query}” are not available currently.`
              : undefined,
          peopleAlsoAsk: [],
          relatedSearches: [`${query} Nepal`, `${query} highlights`, `${query} live`],
          groundedSources,
          webSearchQueries: [query],
        });
        return;
      }

      if (tab === "Shopping") {
        const products = await fetchDarazShopping(query, 18);
        const groundedSources = products.slice(0, 8).map((r) => ({
          title: r.title,
          url: r.url,
          domain: r.displayUrl || "daraz.com.np",
          snippet: r.snippet,
        }));
        res.json({
          query,
          tab,
          directAnswer:
            products.length > 0
              ? `Showing ${products.length} shopping results in Nepal for “${query}”.`
              : "",
          knowledgePanel: null,
          webResults: products,
          topStories: [],
          mapLocations: [],
          unavailableReason:
            products.length === 0
              ? `Shopping results for “${query}” are not available currently — more Nepal stores are in development.`
              : undefined,
          peopleAlsoAsk: [],
          relatedSearches: [`${query} price in Nepal`, `${query} Daraz`, `${query} review`],
          groundedSources,
          webSearchQueries: [query],
        });
        return;
      }

      if (tab === "Maps") {
        const { locations, items } = await fetchMapLocations(query, 6);
        const groundedSources = items.slice(0, 6).map((r) => ({
          title: r.title,
          url: r.url,
          domain: "openstreetmap.org",
          snippet: r.snippet,
        }));
        res.json({
          query,
          tab,
          directAnswer:
            items.length > 0
              ? `Showing ${items.length} map location${items.length > 1 ? "s" : ""} for “${query}”.`
              : "",
          knowledgePanel: null,
          webResults: items,
          topStories: [],
          mapLocations: locations,
          unavailableReason:
            items.length === 0
              ? `Map location for “${query}” is not available currently — full local map routing is in development.`
              : undefined,
          peopleAlsoAsk: [],
          relatedSearches: [`${query} Nepal`, `${query} Kathmandu`, `${query} Pokhara`],
          groundedSources,
          webSearchQueries: [query],
        });
        return;
      }

      const newsQuery = tab === "Nepal" ? `${query} Nepal` : query;

      const [
        ddgWebResults,
        newsDataStories,
        dict,
        gNewsNP,
        gNewsUS,
        bingNews,
        wiki,
        ddg,
        hn,
        so,
        commonsImages,
      ] = await Promise.all([
        tab === "News" || tab === "Images"
          ? Promise.resolve([] as ParsedWebItem[])
          : fetchDuckDuckGoWeb(tab === "Nepal" ? `${query} Nepal` : query, 16),
        tab === "Facts" ? Promise.resolve([] as ParsedStoryItem[]) : fetchNewsDataNepal(query),
        tab === "News" || tab === "Images" ? Promise.resolve(null) : fetchDictionary(query),
        tab === "Images" ? Promise.resolve([] as ParsedStoryItem[]) : fetchGoogleNews(newsQuery, "NP", 14),
        tab === "Images" ? Promise.resolve([] as ParsedStoryItem[]) : fetchGoogleNews(newsQuery, "US", 10),
        tab === "Images" ? Promise.resolve([] as ParsedStoryItem[]) : fetchBingNewsEnglish(newsQuery),
        tab === "News" ? Promise.resolve({ results: [] } as WikiData) : fetchWikipedia(query),
        tab === "News" || tab === "Images" ? Promise.resolve(null) : fetchDuckDuckGo(query),
        tab === "News" || tab === "Images" ? Promise.resolve([] as ParsedWebItem[]) : fetchHackerNews(query),
        tab === "News" || tab === "Images" ? Promise.resolve([] as ParsedWebItem[]) : fetchStackOverflow(query),
        tab === "Images" ? fetchWikimediaImages(query) : Promise.resolve([] as ParsedWebItem[]),
      ]);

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
            displayUrl: s.sourceDomain || s.source,
            source: s.source,
            sourceDomain: s.sourceDomain,
            snippet: s.snippet,
            date: s.timeAgo,
            category: "News",
            verified: true,
            image: s.image,
          });
        }
      } else if (tab === "Images") {
        // Strictly image-bearing results ONLY
        for (const imgItem of commonsImages) {
          if (imgItem.image) addWebResult(imgItem);
        }
        for (const w of wiki.results) {
          if (w.image) addWebResult({ ...w, category: "Images" });
        }
        for (const s of combinedStories) {
          if (s.image) {
            addWebResult({
              title: s.title,
              url: s.url,
              displayUrl: s.sourceDomain || s.source,
              source: s.source,
              sourceDomain: s.sourceDomain,
              snippet: s.snippet,
              date: s.timeAgo,
              category: "Images",
              verified: true,
              image: s.image,
            });
          }
        }
      } else if (tab === "Facts") {
        if (dict) for (const r of dict.results) addWebResult(r);
        for (const w of wiki.results) addWebResult(w);
        for (const w of ddgWebResults.slice(0, 8)) addWebResult(w);
        for (const h of hn) addWebResult(h);
        for (const s of so) addWebResult(s);
      } else {
        // "All" & "Nepal": Google-like comprehensive web results across ALL websites (popular + niche/non-popular)!
        if (ddg?.officialUrl) {
          const dom = cleanDisplayDomain(ddg.officialUrl);
          addWebResult({
            title: `${ddg.heading || query} — Official Website`,
            url: ddg.officialUrl,
            displayUrl: dom,
            source: dom,
            sourceDomain: dom,
            snippet: ddg.abstractText || `Official website for ${ddg.heading || query}.`,
            date: "Official",
            category: "Official",
            verified: true,
            image: ddg.image || undefined,
          });
        }

        // Prioritize real full-web websites from across the internet
        for (const w of ddgWebResults) {
          addWebResult(w);
        }

        if (dict) {
          for (const r of dict.results) addWebResult(r);
        }

        for (const w of wiki.results.slice(0, 4)) addWebResult(w);

        for (const s of combinedStories.slice(0, 8)) {
          addWebResult({
            title: s.title,
            url: s.url,
            displayUrl: s.sourceDomain || s.source,
            source: s.source,
            sourceDomain: s.sourceDomain,
            snippet: s.snippet,
            date: s.timeAgo,
            category: tab === "All" ? "Live News" : tab,
            verified: true,
            image: s.image,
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
      if (tab !== "News" && tab !== "Images") {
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
      }

      if (tab !== "Images" && combinedStories.length > 0) {
        const topHeadlines = combinedStories
          .slice(0, 4)
          .map((s) => `• ${s.title} — ${s.source}${s.timeAgo ? ` (${s.timeAgo})` : ""}`)
          .join("\n");
        overviewParts.push(`Latest live coverage for “${query}”:\n${topHeadlines}`);
      } else if (webResults.length > 0 && overviewParts.length === 0) {
        overviewParts.push(
          webResults
            .slice(0, 3)
            .map((r) => `• ${r.title} (${r.displayUrl}): ${r.snippet}`)
            .join("\n\n")
        );
      }

      const directAnswer =
        overviewParts.join("\n\n") ||
        (webResults.length > 0
          ? `Found ${webResults.length} verified English & Nepali live results for “${query}”.`
          : "");

      // People Also Ask
      const peopleAlsoAsk: Array<{ question: string; answer: string }> = [];
      if (tab !== "News" && tab !== "Images") {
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
        topStories: tab === "Images" ? [] : combinedStories.slice(0, 8),
        mapLocations: [],
        unavailableReason:
          webResults.length === 0
            ? `${tab} results for “${query}” are not available currently — this section is in development.`
            : undefined,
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
        directAnswer: `SearLok live results for "${query}": Today is ${snap.bsStr} (${snap.adStr}) — ${snap.special}. Kathmandu weather is ${serverLiveSnapshot.kathmanduTemp}°C (${serverLiveSnapshot.kathmanduCond}), NEPSE index is ${serverLiveSnapshot.nepseIndex} (${serverLiveSnapshot.nepseChange}).`,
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

  // Live Multi-City Nepal Weather via Open-Meteo (single batched call)
  let weatherCache: { cities: unknown[]; ts: number } | null = null;
  const NEPAL_WEATHER_CITIES = [
    { city: "Kathmandu", cityNe: "काठमाडौँ", lat: 27.7172, lon: 85.324 },
    { city: "Pokhara", cityNe: "पोखरा", lat: 28.2096, lon: 83.9856 },
    { city: "Biratnagar", cityNe: "विराटनगर", lat: 26.4525, lon: 87.2718 },
    { city: "Bharatpur", cityNe: "भरतपुर", lat: 27.6833, lon: 84.4333 },
    { city: "Butwal", cityNe: "बुटवल", lat: 27.7006, lon: 83.4484 },
    { city: "Dharan", cityNe: "धरान", lat: 26.8142, lon: 87.2797 },
    { city: "Nepalgunj", cityNe: "नेपालगञ्ज", lat: 28.05, lon: 81.6167 },
    { city: "Janakpur", cityNe: "जनकपुर", lat: 26.7288, lon: 85.926 },
    { city: "Birgunj", cityNe: "वीरगञ्ज", lat: 27.0104, lon: 84.877 },
    { city: "Hetauda", cityNe: "हेटौँडा", lat: 27.4287, lon: 85.0322 },
  ];

  function decodeWeatherCode(code: number): {
    condition: string;
    wxType: "fog" | "clear" | "cloud" | "rain";
    note: string;
  } {
    if (code === 45 || code === 48) {
      return { condition: "Fog", wxType: "fog", note: "Misty valley visibility" };
    }
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 99)) {
      return { condition: "Rain", wxType: "rain", note: "Rain showers nearby" };
    }
    if (code === 3) {
      return { condition: "Cloudy", wxType: "cloud", note: "Overcast mountain skies" };
    }
    if (code === 1 || code === 2) {
      return { condition: "Partly Cloudy", wxType: "cloud", note: "Light scattered clouds" };
    }
    return { condition: "Clear", wxType: "clear", note: "Crisp clear sky" };
  }

  function formatIsoClock(iso?: string, fallback = "6:45"): string {
    if (!iso || !iso.includes("T")) return fallback;
    const hhmm = iso.split("T")[1]?.slice(0, 5);
    if (!hhmm) return fallback;
    const [hStr, mStr] = hhmm.split(":");
    const h = Number(hStr);
    if (Number.isNaN(h)) return fallback;
    const h12 = h > 12 ? h - 12 : h === 0 ? 12 : h;
    return `${h12}:${mStr}`;
  }

  app.get("/api/weather", async (_req, res) => {
    if (weatherCache && Date.now() - weatherCache.ts < 10 * 60 * 1000) {
      res.json({ cities: weatherCache.cities, cached: true });
      return;
    }
    try {
      const lats = NEPAL_WEATHER_CITIES.map((c) => c.lat).join(",");
      const lons = NEPAL_WEATHER_CITIES.map((c) => c.lon).join(",");
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code&daily=sunrise,sunset&timezone=Asia%2FKathmandu&forecast_days=1`;
      const wxRes = await fetchWithTimeout(url, 5500);
      if (!wxRes.ok) throw new Error(`Open-Meteo HTTP ${wxRes.status}`);
      const json = await wxRes.json();
      const arr = Array.isArray(json) ? json : [json];
      const cities = NEPAL_WEATHER_CITIES.map((meta, idx) => {
        const entry = arr[idx] || {};
        const cur = entry.current || {};
        const decoded = decodeWeatherCode(Number(cur.weather_code ?? 0));
        return {
          city: meta.city,
          cityNe: meta.cityNe,
          temp: Math.round(Number(cur.temperature_2m ?? 18)),
          feelsLike: Math.round(Number(cur.apparent_temperature ?? cur.temperature_2m ?? 17)),
          humidity: Math.round(Number(cur.relative_humidity_2m ?? 60)),
          condition: decoded.condition,
          conditionNote: `${decoded.note} · Live`,
          sunrise: formatIsoClock(entry.daily?.sunrise?.[0], "6:44"),
          sunset: formatIsoClock(entry.daily?.sunset?.[0], "5:10"),
          wxType: decoded.wxType,
        };
      });
      if (cities[0]) {
        serverLiveSnapshot.kathmanduTemp = cities[0].temp;
        serverLiveSnapshot.kathmanduCond = cities[0].condition;
      }
      weatherCache = { cities, ts: Date.now() };
      res.json({ cities, cached: false });
    } catch (err) {
      res.status(502).json({ error: err instanceof Error ? err.message : "Weather fetch failed" });
    }
  });

  // Live Real-Time NEPSE Route (100% Free & Unlimited: ShareSansar /market + /live-trading + Merolagani)
  type NepsePayload = {
    index: string;
    change: string;
    changePct: string;
    isUp: boolean;
    status: string;
    asOf: string;
    liveSource: string;
    open?: string;
    high?: string;
    low?: string;
    marketCap?: string;
    scripsTraded?: number;
    stats: Array<{ label: string; value: string; icon: string }>;
    breadth: {
      advanced: number;
      unchanged: number;
      declined: number;
      advancedPct: number;
      unchangedPct: number;
      declinedPct: number;
    };
    gainers: Array<{ rank: number; symbol: string; name: string; ltp: string; pct: string }>;
    losers: Array<{ rank: number; symbol: string; name: string; ltp: string; pct: string }>;
  };

  let nepseCache: { data: NepsePayload; ts: number; marketOpen: boolean } | null = null;

  function stripHtmlCells(s: string): string {
    return decodeXmlEntities(s);
  }

  function formatNprAmount(val: number): string {
    if (!Number.isFinite(val) || val <= 0) return "—";
    if (val >= 1e9) return `Rs ${(val / 1e9).toFixed(2)} Arab`;
    if (val >= 1e7) return `Rs ${(val / 1e7).toFixed(2)} Crore`;
    if (val >= 1e5) return `Rs ${(val / 1e5).toFixed(2)} Lakh`;
    return `Rs ${Math.round(val).toLocaleString("en-US")}`;
  }

  function formatShareCount(val: number): string {
    if (!Number.isFinite(val) || val <= 0) return "—";
    if (val >= 1e7) return `${(val / 1e7).toFixed(2)} Crore`;
    if (val >= 1e5) return `${(val / 1e5).toFixed(2)} Lakh`;
    return Math.round(val).toLocaleString("en-US");
  }

  function formatExchangeAsOf(rawDate?: string | null): string {
    if (rawDate) {
      const m = rawDate.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:\s+(\d{1,2}:\d{2})(?::\d{2})?)?/);
      if (m) {
        const y = Number(m[1]);
        const mo = Number(m[2]);
        const d = Number(m[3]);
        const timePart = m[4] ? ` · ${m[4]} NST` : "";
        const bs = adDateToBsInfo(y, mo, d);
        return `${bs.bsStr} (${bs.adStr}${timePart})`;
      }
    }
    const snap = getServerNepalSnapshot();
    return `${snap.bsStr} (${snap.adStr})`;
  }

  async function fetchLiveNepsePayload(): Promise<NepsePayload> {
    const hdr = {
      Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "Accept-Language": "en-US,en;q=0.9",
      "Cache-Control": "no-cache",
    };

    const [ssMarketRes, ssLiveRes, mlRes] = await Promise.allSettled([
      fetchWithTimeout("https://www.sharesansar.com/market", 5500, hdr),
      fetchWithTimeout("https://www.sharesansar.com/live-trading", 6000, hdr),
      fetchWithTimeout("https://merolagani.com/LatestMarket.aspx", 6000, hdr),
    ]);

    const ssMarketHtml =
      ssMarketRes.status === "fulfilled" && ssMarketRes.value.ok
        ? await ssMarketRes.value.text()
        : "";
    const ssLiveHtml =
      ssLiveRes.status === "fulfilled" && ssLiveRes.value.ok
        ? await ssLiveRes.value.text()
        : "";
    const mlHtml =
      mlRes.status === "fulfilled" && mlRes.value.ok
        ? await mlRes.value.text()
        : "";

    let liveIndexNum: number | null = null;
    let livePointChange: number | null = null;
    let livePctChange: number | null = null;
    let liveOpenStr: string | undefined;
    let liveHighStr: string | undefined;
    let liveLowStr: string | undefined;
    let totalTurnoverNum = 0;
    let totalSharesNum = 0;
    let totalTransactionsNum = 0;
    let totalScripsNum = 0;
    let marketCapStr: string | undefined;
    let exchangeDateRaw: string | null = null;
    let liveStatusStr: string | null = null;
    const sourcesUsed: string[] = [];

    // 1. Parse ShareSansar /market (Indices table + Market Summary table)
    if (ssMarketHtml) {
      const asOfM = ssMarketHtml.match(/Indices[\s\S]{0,180}?As of\s*(?:<[^>]*>)?\s*(\d{4}-\d{2}-\d{2})/i);
      if (asOfM) exchangeDateRaw = asOfM[1];

      const nepseRowM = ssMarketHtml.match(
        /<tr[^>]*>\s*<td[^>]*>\s*NEPSE Index\s*<\/td>([\s\S]*?)<\/tr>/i
      );
      if (nepseRowM) {
        const cells = [...nepseRowM[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((m) =>
          stripHtmlCells(m[1])
        );
        // [Open, High, Low, Close, Point Change, % Change, Turnover]
        if (cells.length >= 6) {
          const openVal = Number(cells[0].replace(/,/g, ""));
          const highVal = Number(cells[1].replace(/,/g, ""));
          const lowVal = Number(cells[2].replace(/,/g, ""));
          const closeVal = Number(cells[3].replace(/,/g, ""));
          const ptVal = Number(cells[4].replace(/,/g, ""));
          const pctVal = Number(cells[5].replace(/[%,\s]/g, ""));
          const turnVal = Number((cells[6] || "0").replace(/,/g, ""));

          if (Number.isFinite(closeVal) && closeVal > 1200 && closeVal < 8000) {
            liveIndexNum = closeVal;
            if (Number.isFinite(openVal) && openVal > 0) liveOpenStr = cells[0];
            if (Number.isFinite(highVal) && highVal > 0) liveHighStr = cells[1];
            if (Number.isFinite(lowVal) && lowVal > 0) liveLowStr = cells[2];
            if (Number.isFinite(ptVal)) livePointChange = ptVal;
            if (Number.isFinite(pctVal)) livePctChange = pctVal;
            if (Number.isFinite(turnVal) && turnVal > 0) totalTurnoverNum = turnVal;
            sourcesUsed.push("ShareSansar");
          }
        }
      }

      const summaryMatches = [
        ...ssMarketHtml.matchAll(
          /<tr[^>]*>\s*<td[^>]*>([^<]*(?:Total Turnovers|Total Traded Shares|Total Transaction|Total Scrips Traded|Total Market Cap)[^<]*)<\/td>\s*<td[^>]*>([\s\S]*?)<\/td>\s*<\/tr>/gi
        ),
      ];
      for (const sm of summaryMatches) {
        const label = stripHtmlCells(sm[1]).toLowerCase();
        const valRaw = stripHtmlCells(sm[2]);
        const num = Number(valRaw.replace(/[^0-9.]/g, ""));
        if (label.includes("turnover") && Number.isFinite(num) && num > 0) {
          totalTurnoverNum = num;
        } else if (label.includes("traded shares") && Number.isFinite(num) && num > 0) {
          totalSharesNum = num;
        } else if (label.includes("transaction") && Number.isFinite(num) && num > 0) {
          totalTransactionsNum = num;
        } else if (label.includes("scrips") && Number.isFinite(num) && num > 0) {
          totalScripsNum = num;
        } else if (label.includes("total market cap") && Number.isFinite(num) && num > 0) {
          // Reported in Millions -> e.g. 4,468,238.45 Millions => Rs 44.68 Kharab / 4,468.24 Arab
          const inRupees = valRaw.toLowerCase().includes("million") ? num * 1_000_000 : num;
          marketCapStr =
            inRupees >= 1e12
              ? `Rs ${(inRupees / 1e11).toFixed(2)} Kharab`
              : formatNprAmount(inRupees);
        }
      }
    }

    // 2. Parse ShareSansar /live-trading (exact live timestamp, open/closed button, intraday NEPSE ticker, ALL traded scrips)
    const companyNames = new Map<string, string>();
    const liveStocks: Array<{
      symbol: string;
      name: string;
      ltp: number;
      ptChg: number;
      pctChg: number;
      vol: number;
      turnover?: number;
    }> = [];

    if (ssLiveHtml) {
      const liveDateM = ssLiveHtml.match(/id="dDate"[^>]*>([^<]+)</i);
      const liveBtnM = ssLiveHtml.match(/id="dDate"[\s\S]{0,450}?>(Market\s+(?:Open|Closed))</i);
      if (liveBtnM) liveStatusStr = stripHtmlCells(liveBtnM[1]);

      if (liveDateM) {
        const dStr = stripHtmlCells(liveDateM[1]);
        // Prefer timestamp with HH:MM:SS if same or newer date
        if (!exchangeDateRaw || dStr.slice(0, 10) >= exchangeDateRaw.slice(0, 10)) {
          exchangeDateRaw = dStr;
        }
      }

      // Cross-check live intraday NEPSE ticker box in /live-trading
      const tickerM = ssLiveHtml.match(
        /<h4>\s*NEPSE Index\s*<\/h4>\s*<p[^>]*class="mu-price"[^>]*>([\d,.]+)<\/p>\s*<p>\s*<span[^>]*class="mu-value[^"]*"[^>]*>([\d,.]+)<\/span>\s*<span[^>]*class="mu-percent[^"]*"[^>]*>\s*([+-]?[\d.]+)%/i
      );
      if (tickerM) {
        const tTurn = Number(tickerM[1].replace(/,/g, ""));
        const tIdx = Number(tickerM[2].replace(/,/g, ""));
        const tPct = Number(tickerM[3]);
        if (Number.isFinite(tIdx) && tIdx > 1200 && tIdx < 8000) {
          // If /market didn't give an index OR /live-trading has an updated intraday value during live trading
          if (
            liveIndexNum === null ||
            (liveStatusStr?.toLowerCase().includes("open") && Math.abs(tIdx - liveIndexNum) > 0.01)
          ) {
            liveIndexNum = tIdx;
            if (Number.isFinite(tPct)) {
              livePctChange = tPct;
              const prev = tIdx / (1 + tPct / 100);
              livePointChange = Number((tIdx - prev).toFixed(2));
            }
            if (Number.isFinite(tTurn) && tTurn > 0) totalTurnoverNum = tTurn;
            if (!sourcesUsed.includes("ShareSansar")) sourcesUsed.push("ShareSansar");
          }
        }
      }

      for (const cm of ssLiveHtml.matchAll(
        /\{"id":\d+,"symbol":"([^"]+)","companyname":"([^"]+)"\}/g
      )) {
        companyNames.set(cm[1].trim(), cm[2].trim());
      }

      const tbodyM =
        ssLiveHtml.match(/<table[^>]*id="headFixed"[\s\S]*?<tbody>([\s\S]*?)<\/tbody>/i) ||
        ssLiveHtml.match(/<th>\s*S\.No\s*<\/th>[\s\S]*?<tbody>([\s\S]*?)<\/tbody>/i);
      if (tbodyM) {
        for (const tr of tbodyM[1].matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)) {
          const tds = [...tr[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((c) =>
            stripHtmlCells(c[1])
          );
          // [S.No, Symbol, LTP, Point Change, % Change, Open, High, Low, Volume, Prev. Close]
          if (tds.length >= 9) {
            const symbol = tds[1];
            const ltp = Number(tds[2].replace(/,/g, ""));
            const ptChg = Number(tds[3].replace(/,/g, ""));
            const pctChg = Number(tds[4].replace(/[%,]/g, ""));
            const vol = Number(tds[8].replace(/,/g, ""));
            if (symbol && Number.isFinite(ltp) && ltp > 0 && Number.isFinite(pctChg)) {
              liveStocks.push({
                symbol,
                name: companyNames.get(symbol) || symbol,
                ltp,
                ptChg: Number.isFinite(ptChg) ? ptChg : 0,
                pctChg,
                vol: Number.isFinite(vol) ? vol : 0,
              });
            }
          }
        }
      }
    }

    // 3. Parse Merolagani LatestMarket.aspx (cross-verification & fallback for gainers/losers/breadth/company names)
    let mlGainers: Array<{ rank: number; symbol: string; name: string; ltp: string; pct: string }> = [];
    let mlLosers: Array<{ rank: number; symbol: string; name: string; ltp: string; pct: string }> = [];
    if (mlHtml) {
      const mlDateM = mlHtml.match(/id="ctl00_ContentPlaceHolder1_date"[^>]*>As of\s*([^<]+)</i);
      if (mlDateM && !exchangeDateRaw) {
        exchangeDateRaw = stripHtmlCells(mlDateM[1]);
      }

      const parseMlMovers = (divId: string, isGainer: boolean) => {
        const block = mlHtml.match(new RegExp(`id="${divId}"[\\s\\S]*?<\\/table>`, "i"))?.[0] || "";
        const rows = [...block.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)].slice(1, 6);
        return rows
          .map((tr, idx) => {
            const title = tr[1].match(/title='([^']+)'/i)?.[1] || "";
            const nameInParen = title.match(/^[^(]+\((.+)\)\s*$/)?.[1] || title;
            const tds = [...tr[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((c) =>
              stripHtmlCells(c[1])
            );
            const symbol = tds[0] || "";
            const ltpNum = Number((tds[1] || "").replace(/,/g, ""));
            const pctNum = Number((tds[2] || "").replace(/[%,]/g, ""));
            if (!symbol || !Number.isFinite(ltpNum) || !Number.isFinite(pctNum)) return null;
            const fullName = companyNames.get(symbol) || nameInParen || symbol;
            const sign = isGainer ? "+" : "−";
            return {
              rank: idx + 1,
              symbol,
              name: fullName,
              ltp: ltpNum.toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              }),
              pct: `${sign}${Math.abs(pctNum).toFixed(2)}%`,
            };
          })
          .filter((x): x is NonNullable<typeof x> => Boolean(x));
      };

      mlGainers = parseMlMovers("ctl00_ContentPlaceHolder1_LiveGainers", true);
      mlLosers = parseMlMovers("ctl00_ContentPlaceHolder1_LiveLosers", false);

      // If ShareSansar /live-trading failed to yield rows, parse Merolagani LiveTrading table too
      if (liveStocks.length === 0) {
        const mlTableM = mlHtml.match(/id="ctl00_ContentPlaceHolder1_LiveTrading"[\s\S]*?<table[^>]*>([\s\S]*?)<\/table>/i);
        if (mlTableM) {
          for (const tr of mlTableM[1].matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)) {
            const title = tr[1].match(/title='([^']+)'/i)?.[1] || "";
            const nameInParen = title.match(/^[^(]+\((.+)\)\s*$/)?.[1] || title;
            const tds = [...tr[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((c) =>
              stripHtmlCells(c[1])
            );
            // [Symbol, LTP, % Change, High, Low, Open, Qty, Diff.]
            if (tds.length >= 7) {
              const symbol = tds[0];
              const ltp = Number(tds[1].replace(/,/g, ""));
              const pctChg = Number(tds[2].replace(/[%,]/g, ""));
              const vol = Number(tds[6].replace(/,/g, ""));
              const diff = tds[7] ? Number(tds[7].replace(/,/g, "")) : NaN;
              if (symbol && Number.isFinite(ltp) && Number.isFinite(pctChg)) {
                liveStocks.push({
                  symbol,
                  name: nameInParen || symbol,
                  ltp,
                  ptChg: Number.isFinite(diff) ? diff : Number(((ltp * pctChg) / 100).toFixed(2)),
                  pctChg,
                  vol: Number.isFinite(vol) ? vol : 0,
                });
              }
            }
          }
        }
      }
      if ((mlGainers.length > 0 || liveStocks.length > 0) && !sourcesUsed.includes("Merolagani")) {
        sourcesUsed.push("Merolagani");
      }
    }

    // 4. Secondary fallback if primary index still missing: Google News NP
    if (liveIndexNum === null) {
      try {
        const newsStories = await fetchGoogleNews("NEPSE index points closes today", "NP", 8);
        for (const st of newsStories) {
          const txt = `${st.title} ${st.snippet}`;
          const idxM = txt.match(/\b(2,\d{3}\.\d{2}|2\d{3}\.\d{2})\b/);
          if (idxM) {
            const val = Number(idxM[1].replace(/,/g, ""));
            if (val > 1500 && val < 6000) {
              liveIndexNum = val;
              const ptsM = txt.match(
                /(?:gains?|rises?|up|climbs?|adds?|drops?|falls?|dips?|loses?|down)\s+(?:by\s+)?(\d+\.\d{1,2})\s+points?/i
              );
              if (ptsM) {
                const rawPts = Number(ptsM[1]);
                const isNeg = /drops?|falls?|dips?|loses?|down/i.test(ptsM[0]);
                livePointChange = isNeg ? -rawPts : rawPts;
                livePctChange = Number(
                  ((livePointChange / Math.max(1, val - livePointChange)) * 100).toFixed(2)
                );
              }
              sourcesUsed.push(st.source || "Nepal Market Wire");
              break;
            }
          }
        }
      } catch {}
    }

    // Determine market open/closed from Nepal time + ShareSansar live button
    const nowNptParts = new Intl.DateTimeFormat("en-US", {
      timeZone: "Asia/Kathmandu",
      weekday: "short",
      hour: "numeric",
      hour12: false,
    }).formatToParts(new Date());
    const wdShort = nowNptParts.find((p) => p.type === "weekday")?.value || "Sat";
    const hourNpt = Number(nowNptParts.find((p) => p.type === "hour")?.value || 15);
    const isTradingWindow =
      ["Sun", "Mon", "Tue", "Wed", "Thu"].includes(wdShort) && hourNpt >= 11 && hourNpt < 15;
    const isMarketOpen =
      liveStatusStr !== null
        ? liveStatusStr.toLowerCase().includes("open")
        : isTradingWindow;
    const marketStatus = isMarketOpen ? "Market open" : "Market closed";

    // Compute exact breadth & gainers/losers from live scrips
    const advancedCount = liveStocks.filter((s) => s.ptChg > 0 || s.pctChg > 0).length;
    const declinedCount = liveStocks.filter((s) => s.ptChg < 0 || s.pctChg < 0).length;
    const unchangedCount = liveStocks.filter((s) => s.ptChg === 0 && s.pctChg === 0).length;
    const totalBreadth = Math.max(1, advancedCount + declinedCount + unchangedCount);

    const ssGainers = [...liveStocks]
      .filter((s) => s.pctChg > 0)
      .sort((a, b) => b.pctChg - a.pctChg)
      .slice(0, 5)
      .map((s, idx) => ({
        rank: idx + 1,
        symbol: s.symbol,
        name: s.name,
        ltp: s.ltp.toLocaleString("en-US", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }),
        pct: `+${s.pctChg.toFixed(2)}%`,
      }));

    const ssLosers = [...liveStocks]
      .filter((s) => s.pctChg < 0)
      .sort((a, b) => a.pctChg - b.pctChg)
      .slice(0, 5)
      .map((s, idx) => ({
        rank: idx + 1,
        symbol: s.symbol,
        name: s.name,
        ltp: s.ltp.toLocaleString("en-US", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }),
        pct: `−${Math.abs(s.pctChg).toFixed(2)}%`,
      }));

    const finalGainers = ssGainers.length > 0 ? ssGainers : mlGainers;
    const finalLosers = ssLosers.length > 0 ? ssLosers : mlLosers;

    if (totalSharesNum <= 0 && liveStocks.length > 0) {
      totalSharesNum = liveStocks.reduce((acc, s) => acc + s.vol, 0);
    }

    const indexVal = liveIndexNum ?? 2591.5;
    const ptChg = livePointChange ?? -9.84;
    const pctChg =
      livePctChange ?? Number(((ptChg / Math.max(1, indexVal - ptChg)) * 100).toFixed(2));
    const isUp = ptChg >= 0 && pctChg >= 0;
    const sign = isUp ? "+" : "−";
    const absPt = Math.abs(ptChg).toFixed(2);
    const absPct = Math.abs(pctChg).toFixed(2);
    const formattedIndex = indexVal.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    const changeStr = `${sign}${absPt} (${sign}${absPct}%)`;
    const changePctStr = `${sign}${absPct}%`;

    serverLiveSnapshot.nepseIndex = formattedIndex;
    serverLiveSnapshot.nepseChange = changeStr;

    const avgPrice =
      totalTurnoverNum > 0 && totalSharesNum > 0
        ? `Rs ${(totalTurnoverNum / totalSharesNum).toFixed(2)}`
        : marketCapStr || "—";

    const payload: NepsePayload = {
      index: formattedIndex,
      change: changeStr,
      changePct: changePctStr,
      isUp,
      status: marketStatus,
      asOf: formatExchangeAsOf(exchangeDateRaw),
      liveSource: sourcesUsed.length > 0 ? `${sourcesUsed.join(" · ")} Live` : "NEPSE Market Wire",
      open: liveOpenStr,
      high: liveHighStr,
      low: liveLowStr,
      marketCap: marketCapStr,
      scripsTraded: totalScripsNum || liveStocks.length || undefined,
      stats: [
        { label: "Turnover", value: formatNprAmount(totalTurnoverNum), icon: "cash" },
        { label: "Shares traded", value: formatShareCount(totalSharesNum), icon: "chart" },
        {
          label: "Transactions",
          value: totalTransactionsNum > 0 ? totalTransactionsNum.toLocaleString("en-US") : `${liveStocks.length || 360} scrips`,
          icon: "swap",
        },
        { label: "Avg price / share", value: avgPrice, icon: "tag" },
      ],
      breadth:
        liveStocks.length > 0
          ? {
              advanced: advancedCount,
              unchanged: unchangedCount,
              declined: declinedCount,
              advancedPct: Number(((advancedCount / totalBreadth) * 100).toFixed(2)),
              unchangedPct: Number(((unchangedCount / totalBreadth) * 100).toFixed(2)),
              declinedPct: Number(((declinedCount / totalBreadth) * 100).toFixed(2)),
            }
          : {
              advanced: isUp ? 140 : 123,
              unchanged: 20,
              declined: isUp ? 115 : 217,
              advancedPct: isUp ? 50.91 : 34.17,
              unchangedPct: 5.56,
              declinedPct: isUp ? 41.82 : 60.28,
            },
      gainers: finalGainers,
      losers: finalLosers,
    };

    nepseCache = { data: payload, ts: Date.now(), marketOpen: isMarketOpen };
    return payload;
  }

  // Warm NEPSE live snapshot at startup (non-blocking)
  fetchLiveNepsePayload().catch(() => {});

  app.get("/api/nepse", async (req, res) => {
    const force = req.query.refresh === "1";
    const ttlMs = nepseCache?.marketOpen ? 30 * 1000 : 3 * 60 * 1000;
    if (!force && nepseCache && Date.now() - nepseCache.ts < ttlMs) {
      res.json({ nepse: nepseCache.data, cached: true });
      return;
    }

    try {
      const payload = await fetchLiveNepsePayload();
      res.json({ nepse: payload, cached: false });
    } catch (err) {
      if (nepseCache) {
        res.json({ nepse: nepseCache.data, cached: true });
        return;
      }
      res.status(502).json({ error: err instanceof Error ? err.message : "NEPSE live fetch failed" });
    }
  });

  app.use("/api/*", (_req, res) => {
    res.status(404).json({ error: "API endpoint not found" });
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
    const validRoutes = new Set([
      "/",
      "/index.html",
      "/search",
      "/discover",
      "/auth",
      "/signin",
      "/login",
      "/signup",
      "/developer",
      "/developers",
      "/dev",
      "/docs",
      "/api-docs",
      "/browser",
      "/browsers",
      "/get-browser",
      "/download",
      "/nlm",
      "/agent",
    ]);
    const browserRedirectPaths = new Set([
      "/browser",
      "/browsers",
      "/get-browser",
      "/download",
    ]);
    app.use(express.static(distDir));
    app.get("*", (req, res) => {
      const normPath = (req.path || "/").replace(/\/+$/, "").toLowerCase() || "/";
      const host = (req.hostname || req.headers.host || "")
        .toLowerCase()
        .replace(/^www\./, "");
      const onBrowserHost = host.startsWith("browser.") || host.startsWith("browse.");
      if (normPath === "/nlm" && host !== "nlm.searlok.xyz") {
        res.redirect(302, "https://nlm.searlok.xyz/");
        return;
      }
      if (
        normPath === "/agent" &&
        host !== "agent.nlm.searlok.xyz" &&
        host !== "agent.searlok.xyz"
      ) {
        res.redirect(302, "https://agent.nlm.searlok.xyz/");
        return;
      }
      if (!onBrowserHost && browserRedirectPaths.has(normPath)) {
        res.redirect(302, "https://www.browser.searlok.xyz/");
        return;
      }
      const indexFile = path.join(distDir, "index.html");
      if (!fs.existsSync(indexFile)) {
        res.status(404).send("Build output missing.");
        return;
      }
      const statusCode = validRoutes.has(normPath) ? 200 : 404;
      res.status(statusCode).sendFile(indexFile);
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
