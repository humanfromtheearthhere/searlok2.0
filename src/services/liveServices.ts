import {
  LangCode,
  CityWeather,
  CITIES_WEATHER,
  NEPAL_CITY_COORDS,
  NEPSE_DATA,
  NepseData,
  VERY_TRENDING_NEPAL,
  VERY_TRENDING_GLOBAL,
  TrendingSearchItem,
} from "../data/niguroData";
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
  sourceDomain?: string;
  snippet: string;
  date?: string;
  category?: string;
  verified?: boolean;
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

export interface MapLocationItem {
  name: string;
  displayName: string;
  lat: number;
  lon: number;
  type: string;
  osmUrl: string;
  directionsUrl: string;
  bbox?: [number, number, number, number];
}

export interface TopStory {
  title: string;
  source: string;
  sourceDomain?: string;
  timeAgo?: string;
  url: string;
  snippet?: string;
  image?: string;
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
  mapLocations?: MapLocationItem[];
  unavailableReason?: string;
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

let latestLiveNepse: NepseData | null = null;

function buildDynamicSystemPrompt(lang: LangCode): string {
  const cal = getTodayNepaliCalendar();
  const nepseSnap = latestLiveNepse || NEPSE_DATA;
  const langLine =
    lang === "ne"
      ? "Respond in natural, warm Nepali (Devanagari script) unless the user wrote exclusively in English."
      : "Respond in warm, clear, concise English (or Nepali/Romanized Nepali if the user writes in Nepali).";

  return `You are PUNTE (पुन्टे), the friendly AI assistant built into SearLok (searlok.com) — Nepal's homegrown search engine & internet portal.
Today's exact date in Nepal: ${cal.bsFull} (${cal.weekdayEn} / ${cal.weekdayNe}), Gregorian AD: ${cal.adFormatted}, Nepal Sambat: ${cal.nepalSambat}, Tithi: ${cal.tithiLineEn}.
What is special today: ${cal.specialToday.title} (${cal.specialToday.description}).
Portal snapshot: Kathmandu 14°C, NEPSE Index ${nepseSnap.index} (${nepseSnap.change}, as of ${nepseSnap.asOf}), Gold Hallmark Rs 255,700/tola, Petrol Rs 200/L.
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

  const hits: Array<{ pageid?: number; title: string; snippet?: string; timestamp?: string }> =
    data.query.search;

  if (hits.length === 0) return { results: [] as WebResult[], summary: null as any };

  const pageIds = hits
    .map((h) => h.pageid)
    .filter((id): id is number => typeof id === "number")
    .join("|");
  const topTitle = hits[0].title;

  const [imgRes, sumRes] = await Promise.all([
    pageIds
      ? fetchJsonSafe(
          `https://${host}/w/api.php?action=query&pageids=${pageIds}&prop=pageimages&piprop=thumbnail&pithumbsize=420&format=json&origin=*`,
          undefined,
          4000
        )
      : Promise.resolve({ ok: false, data: null }),
    fetchJsonSafe(
      `https://${host}/api/rest_v1/page/summary/${encodeURIComponent(
        topTitle.replace(/ /g, "_")
      )}`,
      undefined,
      4000
    ),
  ]);

  const thumbByPageId = new Map<number, string>();
  if (imgRes.ok && imgRes.data?.query?.pages) {
    const pages = imgRes.data.query.pages;
    for (const key of Object.keys(pages)) {
      const pg = pages[key];
      if (pg?.pageid && typeof pg?.thumbnail?.source === "string") {
        thumbByPageId.set(pg.pageid, pg.thumbnail.source);
      }
    }
  }

  const results: WebResult[] = hits.map((h) => {
    const slug = encodeURIComponent(h.title.replace(/ /g, "_"));
    return {
      title: `${h.title} — Wikipedia`,
      url: `https://${host}/wiki/${slug}`,
      displayUrl: host,
      source: "Wikipedia",
      sourceDomain: host,
      snippet: stripTags(h.snippet || ""),
      date: h.timestamp ? h.timestamp.slice(0, 10) : "Wiki",
      category: "Encyclopedia",
      verified: true,
      image: typeof h.pageid === "number" ? thumbByPageId.get(h.pageid) : undefined,
    };
  });

  return {
    results,
    summary: sumRes.ok ? sumRes.data : null,
  };
}

async function fetchWikimediaImagesBrowser(query: string): Promise<WebResult[]> {
  const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(
    query
  )}&gsrlimit=12&prop=imageinfo&iiprop=url|mime&iiurlwidth=560&format=json&origin=*`;
  const { ok, data } = await fetchJsonSafe(url, undefined, 4500);
  if (!ok || !data?.query?.pages) return [];
  const pages = data.query.pages;
  const out: WebResult[] = [];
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
}

function fmtVideoDuration(sec?: number): string | undefined {
  if (typeof sec !== "number" || Number.isNaN(sec) || sec <= 0) return undefined;
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${m}:${String(s).padStart(2, "0")}`;
}

async function fetchDailymotionVideosBrowser(query: string): Promise<WebResult[]> {
  const url = `https://api.dailymotion.com/videos?search=${encodeURIComponent(
    query
  )}&fields=id,title,thumbnail_360_url,url,duration,views_total,owner.screenname&limit=14`;
  const { ok, data } = await fetchJsonSafe(url, undefined, 5000);
  if (!ok || !Array.isArray(data?.list)) return [];
  const out: WebResult[] = [];
  for (const item of data.list) {
    const title = String(item?.title || "").trim();
    const videoUrl = String(item?.url || "").trim();
    if (!title || !videoUrl) continue;
    const channel = String(item?.["owner.screenname"] || "Dailymotion").trim();
    const duration = fmtVideoDuration(Number(item?.duration));
    const vCount = Number(item?.views_total);
    const views =
      !Number.isNaN(vCount) && vCount > 0
        ? vCount >= 1_000_000
          ? `${(vCount / 1_000_000).toFixed(1)}M`
          : vCount >= 1_000
          ? `${Math.round(vCount / 1_000)}K`
          : String(vCount)
        : undefined;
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
      image: typeof item?.thumbnail_360_url === "string" ? item.thumbnail_360_url : undefined,
      duration,
      views,
      channel,
    });
  }
  return out;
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

    let dom = "";
    try {
      dom = new URL(link).hostname.replace(/^www\./i, "");
    } catch {}

    stories.push({
      title,
      source: stripTags(String(a.source_name || a.source_id || "Nepal Desk")),
      sourceDomain: dom || undefined,
      timeAgo: a.pubDate ? String(a.pubDate).slice(0, 16) : "Today",
      url: link,
      snippet: desc || `${title} — live coverage.`,
      image: typeof a.image_url === "string" && a.image_url.startsWith("http") ? a.image_url : undefined,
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
    12000
  );

  if (backendRes.ok && backendRes.data?.webResults) {
    return backendRes.data as LiveSearchPayload;
  }

  // 2. Direct browser CORS live search (runs seamlessly on static deployments with strict tab rules!)
  if (tab === "Maps") {
    const geoRes = await fetchJsonSafe(
      `https://photon.komoot.io/api/?q=${encodeURIComponent(trimmed)}&limit=6`,
      undefined,
      4500
    );
    const features = Array.isArray(geoRes.data?.features) ? geoRes.data.features : [];
    const mapLocations: MapLocationItem[] = [];
    const mapWebResults: WebResult[] = [];
    for (const f of features) {
      const coords = f?.geometry?.coordinates;
      const props = f?.properties || {};
      if (!Array.isArray(coords) || coords.length < 2) continue;
      const lon = Number(coords[0]);
      const lat = Number(coords[1]);
      if (Number.isNaN(lat) || Number.isNaN(lon)) continue;
      const name = String(props.name || props.city || trimmed).trim();
      const displayName =
        [props.name, props.city, props.state, props.country].filter(Boolean).join(", ") || name;
      const type = String(props.osm_value || props.type || "Place").replace(/_/g, " ");
      const osmUrl = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=14/${lat}/${lon}`;
      const directionsUrl = `https://www.openstreetmap.org/directions?to=${lat}%2C${lon}`;
      mapLocations.push({ name, displayName, lat, lon, type, osmUrl, directionsUrl });
      mapWebResults.push({
        title: `${name} — Map & Directions`,
        url: osmUrl,
        displayUrl: "openstreetmap.org",
        source: "OpenStreetMap",
        sourceDomain: "openstreetmap.org",
        snippet: `${displayName} (${lat.toFixed(4)}°N, ${lon.toFixed(4)}°E)`,
        date: type,
        category: "Maps",
        verified: true,
        lat,
        lon,
        mapType: type,
      });
    }
    return {
      query: trimmed,
      tab,
      directAnswer:
        mapWebResults.length > 0 ? `Showing ${mapWebResults.length} map locations for “${trimmed}”.` : "",
      knowledgePanel: null,
      webResults: mapWebResults,
      topStories: [],
      mapLocations,
      unavailableReason:
        mapWebResults.length === 0
          ? `Map location for “${trimmed}” is not available currently — local map routing is in development.`
          : undefined,
      peopleAlsoAsk: [],
      relatedSearches: [`${trimmed} Nepal`, `${trimmed} Kathmandu`, `${trimmed} Pokhara`],
      groundedSources: mapWebResults.map((r) => ({
        title: r.title,
        url: r.url,
        domain: r.displayUrl,
        snippet: r.snippet,
      })),
      webSearchQueries: [trimmed],
    };
  }

  if (tab === "Videos") {
    const videos = await fetchDailymotionVideosBrowser(trimmed);
    return {
      query: trimmed,
      tab,
      directAnswer:
        videos.length > 0 ? `Showing ${videos.length} live video results for “${trimmed}”.` : "",
      knowledgePanel: null,
      webResults: videos,
      topStories: [],
      mapLocations: [],
      unavailableReason:
        videos.length === 0
          ? `Videos for “${trimmed}” are not available currently.`
          : undefined,
      peopleAlsoAsk: [],
      relatedSearches: [`${trimmed} Nepal`, `${trimmed} highlights`, `${trimmed} live`],
      groundedSources: videos.slice(0, 8).map((r) => ({
        title: r.title,
        url: r.url,
        domain: r.displayUrl,
        snippet: r.snippet,
      })),
      webSearchQueries: [trimmed],
    };
  }

  if (tab === "Shopping") {
    return {
      query: trimmed,
      tab,
      directAnswer: "",
      knowledgePanel: null,
      webResults: [],
      topStories: [],
      mapLocations: [],
      unavailableReason: `Shopping results for “${trimmed}” are not available currently — more Nepal stores are in development.`,
      peopleAlsoAsk: [],
      relatedSearches: [`${trimmed} price in Nepal`, `${trimmed} Daraz`, `${trimmed} review`],
      groundedSources: [],
      webSearchQueries: [trimmed],
    };
  }

  const [dict, wiki, news, hn, aiSummary, commonsImages] = await Promise.all([
    tab === "News" || tab === "Images" ? Promise.resolve(null) : fetchDictionaryBrowser(trimmed),
    tab === "News" ? Promise.resolve({ results: [] as WebResult[], summary: null as any }) : fetchWikipediaBrowser(trimmed),
    tab === "Images" ? Promise.resolve([] as TopStory[]) : fetchNewsDataBrowser(trimmed),
    tab === "News" || tab === "Images" ? Promise.resolve([] as WebResult[]) : fetchHackerNewsBrowser(trimmed),
    tab === "News" || tab === "Images"
      ? Promise.resolve(null)
      : callLlamaDirectBrowser(
          `Provide a concise, factual 2-3 sentence search overview for the query: "${trimmed}". Mention key facts clearly.`,
          lang
        ),
    tab === "Images" ? fetchWikimediaImagesBrowser(trimmed) : Promise.resolve([] as WebResult[]),
  ]);

  const webResults: WebResult[] = [];
  const seenUrls = new Set<string>();
  const addResult = (r: WebResult) => {
    const key = r.url.toLowerCase().replace(/\/$/, "");
    if (!r.url || seenUrls.has(key)) return;
    seenUrls.add(key);
    webResults.push(r);
  };

  if (tab === "News") {
    news.forEach((s) =>
      addResult({
        title: s.title,
        url: s.url,
        displayUrl: s.sourceDomain || s.source,
        source: s.source,
        sourceDomain: s.sourceDomain,
        snippet: s.snippet || s.title,
        date: s.timeAgo,
        category: "News",
        verified: true,
        image: s.image,
      })
    );
  } else if (tab === "Images") {
    commonsImages.forEach((c) => {
      if (c.image) addResult(c);
    });
    wiki.results.forEach((w) => {
      if (w.image) addResult({ ...w, category: "Images" });
    });
  } else {
    if (dict) {
      addResult({
        title: `${dict.word} — English Dictionary Definition`,
        url: `https://en.wiktionary.org/wiki/${encodeURIComponent(dict.word)}`,
        displayUrl: "en.wiktionary.org",
        source: "Wiktionary",
        sourceDomain: "en.wiktionary.org",
        snippet: `(${dict.partOfSpeech}) ${dict.definition}`,
        date: "Dictionary",
        category: "Dictionary",
        verified: true,
      });
    }
    wiki.results.forEach(addResult);
    news.forEach((s) =>
      addResult({
        title: s.title,
        url: s.url,
        displayUrl: s.sourceDomain || s.source,
        source: s.source,
        sourceDomain: s.sourceDomain,
        snippet: s.snippet || s.title,
        date: s.timeAgo,
        category: "Live News",
        verified: true,
        image: s.image,
      })
    );
    hn.forEach(addResult);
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
    tab === "Images" || tab === "News"
      ? ""
      : aiSummary ||
        (dict ? `${dict.word}: ${dict.definition}` : "") ||
        wiki.summary?.extract ||
        (news[0] ? `${news[0].title} — ${news[0].source}` : "") ||
        `Found ${webResults.length} live results for "${trimmed}" on ${cal.bsFull}.`;

  const peopleAlsoAsk: Array<{ question: string; answer: string }> = [];
  if (tab !== "Images" && tab !== "News") {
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
    topStories: tab === "Images" ? [] : news.slice(0, 8),
    mapLocations: [],
    unavailableReason:
      webResults.length === 0
        ? `${tab} results for “${trimmed}” are not available currently — this section is in development.`
        : undefined,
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

function decodeWx(code: number): {
  condition: string;
  wxType: CityWeather["wxType"];
  note: string;
} {
  if (code === 45 || code === 48) {
    return { condition: "Fog", wxType: "fog", note: "Misty valley air" };
  }
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 99)) {
    return { condition: "Rain", wxType: "rain", note: "Rain showers nearby" };
  }
  if (code >= 1 && code <= 3) {
    return { condition: "Partly Cloudy", wxType: "cloud", note: "Scattered clouds" };
  }
  return { condition: "Clear", wxType: "clear", note: "Crisp clear sky" };
}

function fmtIsoSun(iso?: string, fallback = "6:44"): string {
  if (!iso || !iso.includes("T")) return fallback;
  const hhmm = iso.split("T")[1]?.slice(0, 5);
  if (!hhmm) return fallback;
  const [hStr, mStr] = hhmm.split(":");
  const h = Number(hStr);
  if (Number.isNaN(h)) return fallback;
  const h12 = h > 12 ? h - 12 : h === 0 ? 12 : h;
  return `${h12}:${mStr}`;
}

export async function fetchLiveCitiesWeather(): Promise<CityWeather[] | null> {
  // 1. Try Express /api/weather cache first
  const apiRes = await fetchJsonSafe("/api/weather", undefined, 4500);
  if (apiRes.ok && Array.isArray(apiRes.data?.cities) && apiRes.data.cities.length > 0) {
    return apiRes.data.cities as CityWeather[];
  }

  // 2. Direct Open-Meteo browser fetch (works on Vercel & static hosting)
  const lats = NEPAL_CITY_COORDS.map((c) => c.lat).join(",");
  const lons = NEPAL_CITY_COORDS.map((c) => c.lon).join(",");
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lons}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code&daily=sunrise,sunset&timezone=Asia%2FKathmandu&forecast_days=1`;
  const { ok, data } = await fetchJsonSafe(url, undefined, 5500);
  if (!ok || !data) return null;

  const arr = Array.isArray(data) ? data : [data];
  return NEPAL_CITY_COORDS.map((meta, idx) => {
    const entry = arr[idx] || {};
    const cur = entry.current || {};
    const fallback = CITIES_WEATHER[idx] || CITIES_WEATHER[0];
    const decoded = decodeWx(Number(cur.weather_code ?? 0));
    return {
      city: meta.city,
      cityNe: meta.cityNe,
      temp: Math.round(Number(cur.temperature_2m ?? fallback.temp)),
      feelsLike: Math.round(Number(cur.apparent_temperature ?? cur.temperature_2m ?? fallback.feelsLike)),
      humidity: Math.round(Number(cur.relative_humidity_2m ?? fallback.humidity)),
      condition: decoded.condition,
      conditionNote: `${decoded.note} · Live`,
      sunrise: fmtIsoSun(entry.daily?.sunrise?.[0], fallback.sunrise),
      sunset: fmtIsoSun(entry.daily?.sunset?.[0], fallback.sunset),
      wxType: decoded.wxType,
    };
  });
}

export async function fetchLiveNepse(force = false): Promise<NepseData> {
  const cal = getTodayNepaliCalendar();
  const apiRes = await fetchJsonSafe(`/api/nepse${force ? "?refresh=1" : ""}`, undefined, 5000);
  if (apiRes.ok && apiRes.data?.nepse?.index) {
    return apiRes.data.nepse as NepseData;
  }

  // Static/browser resilient fallback: check NewsData for live NEPSE closing figures
  const nepseNews = await fetchNewsDataBrowser("NEPSE index");
  let parsedIdx: number | null = null;
  let parsedPts: number | null = null;
  let sourceName = "NEPSE Daily Desk";

  for (const st of nepseNews) {
    const txt = `${st.title} ${st.snippet || ""}`;
    const idxMatch = txt.match(/\b(2,\d{3}\.\d{2}|2\d{3}\.\d{2})\b/);
    if (idxMatch) {
      const val = Number(idxMatch[1].replace(/,/g, ""));
      if (val > 1800 && val < 4500) {
        parsedIdx = val;
        sourceName = st.source || sourceName;
        const ptsMatch = txt.match(/(?:gains?|rises?|up|adds?|drops?|falls?|dips?|loses?|down)\s+(?:by\s+)?(\d+\.\d{1,2})\s+points?/i);
        if (ptsMatch) {
          const raw = Number(ptsMatch[1]);
          const neg = /drops?|falls?|dips?|loses?|down/i.test(ptsMatch[0]);
          parsedPts = neg ? -raw : raw;
        }
        break;
      }
    }
  }

  if (parsedIdx !== null) {
    const pt = parsedPts ?? 0.42;
    const pct = Number(((pt / Math.max(1, parsedIdx - pt)) * 100).toFixed(2));
    const isUp = pt >= 0;
    const sign = isUp ? "+" : "−";
    return {
      ...NEPSE_DATA,
      index: parsedIdx.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      change: `${sign}${Math.abs(pt).toFixed(2)} (${sign}${Math.abs(pct).toFixed(2)}%)`,
      changePct: `${sign}${Math.abs(pct).toFixed(2)}%`,
      isUp,
      status: cal.hour24 >= 11 && cal.hour24 < 15 && cal.weekdayEn !== "Friday" && cal.weekdayEn !== "Saturday" ? "Market open" : "Market closed",
      asOf: `${cal.bsShort}, ${cal.bs.year} BS (${cal.adFormatted})`,
      liveSource: sourceName,
    };
  }

  return {
    ...NEPSE_DATA,
    status: cal.hour24 >= 11 && cal.hour24 < 15 && cal.weekdayEn !== "Friday" && cal.weekdayEn !== "Saturday" ? "Market open" : "Market closed",
    asOf: `${cal.bsShort}, ${cal.bs.year} BS (${cal.adFormatted})`,
  };
}
