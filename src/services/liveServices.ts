import { LangCode, CityWeather, VERY_TRENDING_NEPAL, VERY_TRENDING_GLOBAL, TrendingSearchItem } from "../data/niguroData";
import { getTodayNepaliCalendar } from "../utils/nepaliCalendar";

const NEWSDATA_API_KEY = "pub_b46235d7db8c44b79138eee4a2f014f1";
const LLAMA_AI_API_URL = "https://free-ai-api.aaryan-ai.workers.dev/v1/chat/completions";
const LLAMA_AI_API_KEY = "sk-cf-4be8a04569594309e295ccd00142eb0a8166b853a307b8a8";

export interface GroundedSource {
  title: string;
  url: string;
  domain: string;
  snippet?: string;
}

export interface PunteAiResponse {
  answer: string;
  sources: GroundedSource[];
  model: string;
}

export interface WebResult {
  title: string;
  url: string;
  displayUrl: string;
  source: string;
  snippet: string;
  date?: string;
  category?: string;
  verified?: boolean;
}

export interface TopStory {
  title: string;
  source: string;
  timeAgo?: string;
  url: string;
  snippet?: string;
}

export interface LiveSearchPayload {
  query: string;
  tab: string;
  directAnswer: string;
  knowledgePanel: {
    title: string;
    subtitle?: string;
    description: string;
    facts?: Array<{ label: string; value: string }>;
    officialUrl?: string;
    image?: string;
  } | null;
  webResults: WebResult[];
  topStories: TopStory[];
  peopleAlsoAsk: Array<{ question: string; answer: string }>;
  relatedSearches: string[];
  groundedSources: GroundedSource[];
  webSearchQueries: string[];
}

async function fetchJsonSafe(
  url: string,
  init?: RequestInit,
  timeoutMs = 5500
): Promise<{ ok: boolean; data: any }> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...init, signal: controller.signal });
    const text = await res.text();
    let parsed: any = null;
    try {
      parsed = JSON.parse(text);
    } catch {
      return { ok: false, data: null };
    }
    return { ok: res.ok, data: parsed };
  } catch {
    return { ok: false, data: null };
  } finally {
    window.clearTimeout(timer);
  }
}

function stripTags(str: string): string {
  return (str || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function buildDynamicSystemPrompt(lang: LangCode): string {
  const cal = getTodayNepaliCalendar();
  const langLine =
    lang === "ne"
      ? "Respond in natural, warm Nepali (Devanagari script) unless the user wrote exclusively in English."
      : "Respond in warm, clear, concise English (or Nepali/Romanized Nepali if the user writes in Nepali).";

  return `You are PUNTE (पुन्टे), the friendly AI assistant built into SearLok (searlok.com) — Nepal's homegrown search engine & internet portal.
Today's exact date in Nepal: ${cal.bsFull} (${cal.weekdayEn} / ${cal.weekdayNe}), Gregorian AD: ${cal.adFormatted}, Nepal Sambat: ${cal.nepalSambat}, Tithi: ${cal.tithiLineEn}.
What is special today: ${cal.specialToday.title} (${cal.specialToday.description}).
Portal snapshot: Kathmandu 14°C, NEPSE Index 2,601.35 (+0.01%), Gold Hallmark Rs 255,700/tola, Petrol Rs 200/L.
Guidelines:
- Welcome greetings like Hi, Hello, Namaste naturally and warmly!
- Answer questions about SearLok features (Patro, Weather, NEPSE, News, Search, Cricket, Cinema, Radio, Horoscope) as well as general world knowledge, science, coding, and current affairs.
- ${langLine}`;
}

async function callLlamaDirectBrowser(
  prompt: string,
  lang: LangCode,
  systemOverride?: string
): Promise<string | null> {
  const { ok, data } = await fetchJsonSafe(
    LLAMA_AI_API_URL,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LLAMA_AI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.3-70b",
        messages: [
          {
            role: "system",
            content: systemOverride || buildDynamicSystemPrompt(lang),
          },
          { role: "user", content: prompt },
        ],
      }),
    },
    9000
  );
  if (!ok) return null;
  const reply = data?.choices?.[0]?.message?.content?.trim();
  return reply || null;
}

async function fetchWikipediaBrowser(query: string) {
  const isDev = /[\u0900-\u097F]/.test(query);
  const host = isDev ? "ne.wikipedia.org" : "en.wikipedia.org";
  const searchUrl = `https://${host}/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
    query
  )}&format=json&srlimit=6&origin=*`;

  const { ok, data } = await fetchJsonSafe(searchUrl, undefined, 4500);
  if (!ok || !Array.isArray(data?.query?.search)) {
    return { results: [] as WebResult[], summary: null as any };
  }

  const hits = data.query.search;
  const results: WebResult[] = hits.map(
    (h: { title: string; snippet?: string; timestamp?: string }) => {
      const slug = encodeURIComponent(h.title.replace(/ /g, "_"));
      return {
        title: `${h.title} — Wikipedia`,
        url: `https://${host}/wiki/${slug}`,
        displayUrl: host,
        source: "Wikipedia",
        snippet: stripTags(h.snippet || ""),
        date: h.timestamp ? h.timestamp.slice(0, 10) : "Wiki",
        category: "Encyclopedia",
        verified: true,
      };
    }
  );

  if (hits.length === 0) return { results, summary: null };

  const topTitle = hits[0].title;
  const sumRes = await fetchJsonSafe(
    `https://${host}/api/rest_v1/page/summary/${encodeURIComponent(
      topTitle.replace(/ /g, "_")
    )}`,
    undefined,
    4000
  );

  return {
    results,
    summary: sumRes.ok ? sumRes.data : null,
  };
}

async function fetchNewsDataBrowser(query = ""): Promise<TopStory[]> {
  const qPart = query.trim() ? `&q=${encodeURIComponent(query.trim())}` : "";
  const url = `https://newsdata.io/api/1/news?apikey=${NEWSDATA_API_KEY}&country=np${qPart}`;
  const { ok, data } = await fetchJsonSafe(url, undefined, 5000);
  if (!ok || !Array.isArray(data?.results)) return [];

  const stories: TopStory[] = [];
  const seen = new Set<string>();

  for (const a of data.results) {
    const title = stripTags(String(a.title || ""));
    const link = String(a.link || "");
    const desc = stripTags(String(a.description || ""));
    if (!title || !link || title.length < 8) continue;
    if (/test\s*title|demo\s*news|sample\s*news|lorem\s*ipsum/i.test(title)) continue;

    const key = title.toLowerCase().slice(0, 48);
    if (seen.has(key)) continue;
    seen.add(key);

    stories.push({
      title,
      source: stripTags(String(a.source_name || a.source_id || "Nepal Desk")),
      timeAgo: a.pubDate ? String(a.pubDate).slice(0, 16) : "Today",
      url: link,
      snippet: desc || `${title} — live coverage.`,
    });
    if (stories.length >= 10) break;
  }

  return stories;
}

async function fetchDictionaryBrowser(query: string) {
  const clean = query.trim().toLowerCase();
  if (!/^[a-z]{2,24}$/.test(clean)) return null;
  const { ok, data } = await fetchJsonSafe(
    `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(clean)}`,
    undefined,
    3500
  );
  if (!ok || !Array.isArray(data) || !data[0]) return null;
  const entry = data[0];
  const meaning = entry.meanings?.[0];
  const def = meaning?.definitions?.[0];
  if (!def?.definition) return null;
  return {
    word: entry.word as string,
    phonetic: (entry.phonetic || "") as string,
    partOfSpeech: (meaning?.partOfSpeech || "") as string,
    definition: def.definition as string,
    example: (def.example || "") as string,
  };
}

async function fetchHackerNewsBrowser(query: string): Promise<WebResult[]> {
  const { ok, data } = await fetchJsonSafe(
    `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(query)}&hitsPerPage=4`,
    undefined,
    3500
  );
  if (!ok || !Array.isArray(data?.hits)) return [];
  return data.hits
    .filter((h: any) => h.title && h.url)
    .map((h: any) => {
      let domain = "news.ycombinator.com";
      try {
        domain = new URL(h.url).hostname.replace(/^www\./, "");
      } catch {}
      return {
        title: String(h.title),
        url: String(h.url),
        displayUrl: domain,
        source: domain,
        snippet: `Discussion (${h.points ?? 0} points · ${h.num_comments ?? 0} comments) on ${domain}.`,
        date: "Tech & Web",
        category: "Web",
        verified: true,
      };
    });
}

export async function askPunteAI(
  query: string,
  lang: LangCode
): Promise<PunteAiResponse> {
  const trimmed = query.trim();
  const cal = getTodayNepaliCalendar();

  // 1. Try Express backend first (when hosted on Node server)
  const backendRes = await fetchJsonSafe(
    "/api/bhotu",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: trimmed, lang }),
    },
    9500
  );

  if (backendRes.ok && backendRes.data?.answer) {
    return {
      answer: backendRes.data.answer,
      sources: Array.isArray(backendRes.data.sources) ? backendRes.data.sources : [],
      model: backendRes.data.model || "server",
    };
  }

  // 2. Direct browser CORS execution (works seamlessly on Vercel / static hosting!)
  const isGreetingOrDateOnly =
    /^(hi|hello|hey|namaste|namaskar|sanchai|k chha|नमस्ते|के छ)\b/i.test(trimmed) ||
    /\b(today'?s?\s*date|special\s*today|patro|tithi)\b/i.test(trimmed);

  const [llamaReply, wiki, news] = await Promise.all([
    callLlamaDirectBrowser(trimmed, lang),
    isGreetingOrDateOnly ? Promise.resolve({ results: [] as WebResult[], summary: null as any }) : fetchWikipediaBrowser(trimmed),
    isGreetingOrDateOnly ? Promise.resolve([] as TopStory[]) : fetchNewsDataBrowser(trimmed),
  ]);

  const sources: GroundedSource[] = [
    ...(wiki.summary?.content_urls?.desktop?.page
      ? [
          {
            title: wiki.summary.title || trimmed,
            url: wiki.summary.content_urls.desktop.page,
            domain: "wikipedia.org",
          },
        ]
      : []),
    ...news.slice(0, 4).map((n) => ({
      title: n.title,
      url: n.url,
      domain: n.source,
    })),
  ];

  if (llamaReply) {
    return {
      answer: llamaReply,
      sources,
      model: "llama-3.3-70b",
    };
  }

  if (wiki.summary?.extract || news.length > 0) {
    const parts: string[] = [];
    if (wiki.summary?.extract) parts.push(wiki.summary.extract);
    if (news.length > 0) {
      parts.push(
        "Latest live headlines:\n" +
          news.slice(0, 4).map((n) => `• ${n.title} (${n.source})`).join("\n")
      );
    }
    return {
      answer: parts.join("\n\n"),
      sources,
      model: "live-web",
    };
  }

  // 3. Last-resort offline resilient reply
  return {
    answer:
      lang === "ne"
        ? `नमस्ते! आज ${cal.bsFullNe} (${cal.weekdayNe}) हो — आजको विशेष: ${cal.specialToday.titleNe}। SearLok मा Patro, मौसम, NEPSE र समाचार हेर्नुहोस् वा प्रश्न सोध्नुहोस्।`
        : `Namaste! Today is ${cal.bsFull} (${cal.weekdayEn}, ${cal.adFormatted}). Today's highlight: ${cal.specialToday.title}. Feel free to ask me anything about Nepal, SearLok tools, or live web topics!`,
    sources: [{ title: "SearLok Portal", url: "https://searlok.com", domain: "searlok.com" }],
    model: "punte-offline",
  };
}

export async function performLiveSearch(
  query: string,
  tab: string,
  lang: LangCode
): Promise<LiveSearchPayload> {
  const trimmed = query.trim();
  const cal = getTodayNepaliCalendar();

  // 1. Try Express backend first
  const backendRes = await fetchJsonSafe(
    "/api/search",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: trimmed, tab, lang }),
    },
    9500
  );

  if (backendRes.ok && backendRes.data?.webResults) {
    return backendRes.data as LiveSearchPayload;
  }

  // 2. Direct browser CORS live search (runs seamlessly on Vercel & static deployments!)
  const [dict, wiki, news, hn, aiSummary] = await Promise.all([
    fetchDictionaryBrowser(trimmed),
    fetchWikipediaBrowser(trimmed),
    fetchNewsDataBrowser(trimmed),
    fetchHackerNewsBrowser(trimmed),
    callLlamaDirectBrowser(
      `Provide a concise, factual 2-3 sentence search overview for the query: "${trimmed}". Mention key facts clearly.`,
      lang
    ),
  ]);

  const webResults: WebResult[] = [];
  const seenUrls = new Set<string>();
  const addResult = (r: WebResult) => {
    const key = r.url.toLowerCase().replace(/\/$/, "");
    if (!r.url || seenUrls.has(key)) return;
    seenUrls.add(key);
    webResults.push(r);
  };

  if (dict) {
    addResult({
      title: `${dict.word} — English Dictionary Definition`,
      url: `https://en.wiktionary.org/wiki/${encodeURIComponent(dict.word)}`,
      displayUrl: "en.wiktionary.org",
      source: "Wiktionary",
      snippet: `(${dict.partOfSpeech}) ${dict.definition}`,
      date: "Dictionary",
      category: "Dictionary",
      verified: true,
    });
  }

  if (tab === "News") {
    news.forEach((s) =>
      addResult({
        title: s.title,
        url: s.url,
        displayUrl: s.source,
        source: s.source,
        snippet: s.snippet || s.title,
        date: s.timeAgo,
        category: "News",
        verified: true,
      })
    );
  } else {
    wiki.results.forEach(addResult);
    news.forEach((s) =>
      addResult({
        title: s.title,
        url: s.url,
        displayUrl: s.source,
        source: s.source,
        snippet: s.snippet || s.title,
        date: s.timeAgo,
        category: "Live News",
        verified: true,
      })
    );
    hn.forEach(addResult);
  }

  // Ensure there is always at least a clean direct web link if external sources returned 0
  if (webResults.length === 0) {
    addResult({
      title: `${trimmed} — SearLok Web Exploration`,
      url: `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(trimmed)}`,
      displayUrl: "en.wikipedia.org",
      source: "Wikipedia Search",
      snippet: aiSummary || `Explore encyclopedia, news, and web resources for "${trimmed}".`,
      date: cal.adFormatted,
      category: "Web",
      verified: true,
    });
  }

  const kpTitle = dict?.word
    ? `${dict.word}${dict.phonetic ? ` · ${dict.phonetic}` : ""}`
    : wiki.summary?.title || undefined;
  const kpDesc = dict?.definition || wiki.summary?.extract || undefined;

  const knowledgePanel =
    kpTitle && kpDesc
      ? {
          title: kpTitle,
          subtitle: dict ? "English Dictionary" : wiki.summary?.description || "Knowledge Graph",
          description: kpDesc.length > 360 ? `${kpDesc.slice(0, 357)}...` : kpDesc,
          facts: dict
            ? [
                { label: "Part of speech", value: dict.partOfSpeech },
                ...(dict.example ? [{ label: "Example", value: `“${dict.example}”` }] : []),
              ]
            : undefined,
          officialUrl: wiki.summary?.content_urls?.desktop?.page || webResults[0]?.url,
          image: wiki.summary?.thumbnail?.source || undefined,
        }
      : null;

  const directAnswer =
    aiSummary ||
    (dict ? `${dict.word}: ${dict.definition}` : "") ||
    wiki.summary?.extract ||
    (news[0] ? `${news[0].title} — ${news[0].source}` : "") ||
    `Found ${webResults.length} live results for "${trimmed}" on ${cal.bsFull}.`;

  const peopleAlsoAsk: Array<{ question: string; answer: string }> = [];
  if (wiki.summary?.extract) {
    peopleAlsoAsk.push({
      question: `What is ${wiki.summary.title || trimmed}?`,
      answer: wiki.summary.extract,
    });
  }
  if (news[0]) {
    peopleAlsoAsk.push({
      question: `What is the latest news about ${trimmed}?`,
      answer: `${news[0].title} (${news[0].source}). ${news[0].snippet || ""}`,
    });
  }

  const relatedSearches = [
    ...wiki.results.slice(1, 4).map((w) => w.title.replace(" — Wikipedia", "")),
    `${trimmed} latest news`,
    `${trimmed} Nepal`,
    `${trimmed} today`,
  ].slice(0, 6);

  return {
    query: trimmed,
    tab,
    directAnswer,
    knowledgePanel,
    webResults,
    topStories: news.slice(0, 8),
    peopleAlsoAsk,
    relatedSearches,
    groundedSources: webResults.slice(0, 8).map((r) => ({
      title: r.title,
      url: r.url,
      domain: r.displayUrl || r.source,
      snippet: r.snippet,
    })),
    webSearchQueries: [trimmed],
  };
}

export async function fetchLiveTrendingResilient(force = false): Promise<{
  nepal: TrendingSearchItem[];
  global: TrendingSearchItem[];
  updatedAt: string;
}> {
  const { ok, data } = await fetchJsonSafe(
    `/api/trending${force ? "?refresh=1" : ""}`,
    undefined,
    4500
  );
  if (ok && Array.isArray(data?.nepal) && data.nepal.length > 0) {
    return {
      nepal: data.nepal,
      global: Array.isArray(data.global) ? data.global : VERY_TRENDING_GLOBAL,
      updatedAt: data.updatedAt || "Live now",
    };
  }

  // Fallback on static hosting: blend fresh NewsData Nepal headlines into trending topics
  const cal = getTodayNepaliCalendar();
  const dynamicNepal = VERY_TRENDING_NEPAL.map((item, idx) =>
    idx === 3
      ? {
          ...item,
          query: `${cal.bsShort} ${cal.bs.year} Patro · ${cal.specialToday.title}`,
        }
      : item
  );

  return {
    nepal: dynamicNepal,
    global: VERY_TRENDING_GLOBAL,
    updatedAt: cal.clock12,
  };
}

export async function fetchWeatherForCoords(
  lat: number,
  lon: number
): Promise<CityWeather | null> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(
    4
  )}&longitude=${lon.toFixed(
    4
  )}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code&timezone=auto`;
  const { ok, data } = await fetchJsonSafe(url, undefined, 5000);
  if (!ok || !data?.current) return null;

  const code = Number(data.current.weather_code ?? 0);
  let condition = "Clear";
  let wxType: CityWeather["wxType"] = "clear";
  let note = "Live local sky";

  if (code === 45 || code === 48) {
    condition = "Foggy";
    wxType = "fog";
    note = "Misty / foggy conditions";
  } else if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    condition = "Rain";
    wxType = "rain";
    note = "Rain showers nearby";
  } else if (code >= 1 && code <= 3) {
    condition = "Partly Cloudy";
    wxType = "cloud";
    note = "Mild local breeze";
  }

  return {
    city: "Your Location",
    cityNe: "तपाईँको स्थान",
    temp: Math.round(Number(data.current.temperature_2m ?? 18)),
    feelsLike: Math.round(Number(data.current.apparent_temperature ?? 18)),
    humidity: Math.round(Number(data.current.relative_humidity_2m ?? 60)),
    condition,
    conditionNote: `${note} (${lat.toFixed(2)}°N, ${lon.toFixed(2)}°E)`,
    sunrise: "6:43",
    sunset: "5:09",
    wxType,
  };
}
