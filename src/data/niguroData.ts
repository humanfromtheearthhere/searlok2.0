export type SpaceMode = "search" | "discover";
export type LangCode = "en" | "ne";
export type SkyPeriod = "morning" | "day" | "evening" | "night";

export interface CityWeather {
  city: string;
  cityNe: string;
  temp: number;
  feelsLike: number;
  humidity: number;
  condition: string;
  conditionNote: string;
  sunrise: string;
  sunset: string;
  wxType: "fog" | "clear" | "cloud" | "rain";
}

export const NEPAL_CITY_COORDS: Array<{
  city: string;
  cityNe: string;
  lat: number;
  lon: number;
}> = [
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

export const CITIES_WEATHER: CityWeather[] = [
  {
    city: "Kathmandu",
    cityNe: "काठमाडौँ",
    temp: 14,
    feelsLike: 13,
    humidity: 67,
    condition: "Fog",
    conditionNote: "Foggy out, go slow",
    sunrise: "6:43",
    sunset: "5:09",
    wxType: "fog",
  },
  {
    city: "Pokhara",
    cityNe: "पोखरा",
    temp: 17,
    feelsLike: 17,
    humidity: 61,
    condition: "Clear",
    conditionNote: "Crisp mountain air",
    sunrise: "6:49",
    sunset: "5:15",
    wxType: "clear",
  },
  {
    city: "Biratnagar",
    cityNe: "विराटनगर",
    temp: 20,
    feelsLike: 20,
    humidity: 58,
    condition: "Mist",
    conditionNote: "Calm evening breeze",
    sunrise: "6:34",
    sunset: "5:02",
    wxType: "fog",
  },
  {
    city: "Bharatpur",
    cityNe: "भरतपुर",
    temp: 18,
    feelsLike: 18,
    humidity: 63,
    condition: "Partly Cloudy",
    conditionNote: "Mild valley dusk",
    sunrise: "6:46",
    sunset: "5:12",
    wxType: "cloud",
  },
  {
    city: "Butwal",
    cityNe: "बुटवल",
    temp: 19,
    feelsLike: 19,
    humidity: 55,
    condition: "Clear",
    conditionNote: "Clear foothills sky",
    sunrise: "6:51",
    sunset: "5:17",
    wxType: "clear",
  },
  {
    city: "Dharan",
    cityNe: "धरान",
    temp: 18,
    feelsLike: 18,
    humidity: 60,
    condition: "Clear",
    conditionNote: "Pleasant hillside air",
    sunrise: "6:34",
    sunset: "5:01",
    wxType: "clear",
  },
  {
    city: "Nepalgunj",
    cityNe: "नेपालगञ्ज",
    temp: 20,
    feelsLike: 20,
    humidity: 52,
    condition: "Hazy",
    conditionNote: "Dry Terai evening",
    sunrise: "6:58",
    sunset: "5:25",
    wxType: "fog",
  },
  {
    city: "Janakpur",
    cityNe: "जनकपुर",
    temp: 19,
    feelsLike: 19,
    humidity: 62,
    condition: "Clear",
    conditionNote: "Calm plains sky",
    sunrise: "6:38",
    sunset: "5:06",
    wxType: "clear",
  },
  {
    city: "Birgunj",
    cityNe: "वीरगञ्ज",
    temp: 19,
    feelsLike: 19,
    humidity: 64,
    condition: "Mist",
    conditionNote: "Light evening haze",
    sunrise: "6:43",
    sunset: "5:11",
    wxType: "fog",
  },
  {
    city: "Hetauda",
    cityNe: "हेटौँडा",
    temp: 16,
    feelsLike: 15,
    humidity: 68,
    condition: "Partly Cloudy",
    conditionNote: "Cool valley breeze",
    sunrise: "6:44",
    sunset: "5:10",
    wxType: "cloud",
  },
];

export interface QuickRateTile {
  id: string;
  label: string;
  labelNe: string;
  value: string;
  sub: string;
  subNe: string;
  isUp?: boolean;
  targetTool: "nepse" | "rates";
}

export const QUICK_RATES: QuickRateTile[] = [
  {
    id: "nepse",
    label: "NEPSE",
    labelNe: "नेप्से",
    value: "2,591.50",
    sub: "▼ −9.84 (−0.37%)",
    subNe: "▼ −९.८४ (−०.३७%)",
    isUp: false,
    targetTool: "nepse",
  },
  {
    id: "petrol",
    label: "Petrol",
    labelNe: "पेट्रोल",
    value: "Rs 200.00",
    sub: "per litre",
    subNe: "प्रति लिटर",
    targetTool: "rates",
  },
  {
    id: "diesel",
    label: "Diesel",
    labelNe: "डिजेल",
    value: "Rs 200.00",
    sub: "per litre",
    subNe: "प्रति लिटर",
    targetTool: "rates",
  },
  {
    id: "lpg",
    label: "LPG",
    labelNe: "एलपीजी ग्यास",
    value: "Rs 2,060.00",
    sub: "per cylinder",
    subNe: "प्रति सिलिन्डर",
    targetTool: "rates",
  },
  {
    id: "gold",
    label: "Gold Hallmark",
    labelNe: "छापावाल सुन",
    value: "Rs 255,700",
    sub: "per tola",
    subNe: "प्रति तोला",
    targetTool: "rates",
  },
];

export interface NepseMover {
  rank: number;
  symbol: string;
  name: string;
  ltp: string;
  pct: string;
}

export interface NepseData {
  index: string;
  change: string;
  changePct: string;
  isUp: boolean;
  status: string;
  asOf: string;
  liveSource?: string;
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
  gainers: NepseMover[];
  losers: NepseMover[];
}

export const NEPSE_DATA: NepseData = {
  index: "2,591.50",
  change: "−9.84 (−0.37%)",
  changePct: "−0.37%",
  isUp: false,
  status: "Market closed",
  asOf: "25 Mangsir, 2083 BS (Dec 11, 2026 · 15:00 NST)",
  liveSource: "ShareSansar · Merolagani Live",
  open: "2,596.02",
  high: "2,602.56",
  low: "2,588.02",
  marketCap: "Rs 44.68 Kharab",
  scripsTraded: 360,
  stats: [
    { label: "Turnover", value: "Rs 3.40 Arab", icon: "cash" },
    { label: "Shares traded", value: "83.94 Lakh", icon: "chart" },
    { label: "Transactions", value: "32,096", icon: "swap" },
    { label: "Avg price / share", value: "Rs 405.26", icon: "tag" },
  ],
  breadth: {
    advanced: 123,
    unchanged: 20,
    declined: 217,
    advancedPct: 34.17,
    unchangedPct: 5.56,
    declinedPct: 60.28,
  },
  gainers: [
    { rank: 1, symbol: "MABEL", name: "Mabilung Energy Limited", ltp: "474.90", pct: "+6.94%" },
    { rank: 2, symbol: "EBLD91", name: "7.50% Everest Bank Limited Debenture 2091", ltp: "1,250.00", pct: "+6.20%" },
    { rank: 3, symbol: "SBCF", name: "Sunrise Bluechip Fund", ltp: "9.40", pct: "+4.21%" },
    { rank: 4, symbol: "BNT", name: "Bottlers Nepal (Terai) Limited", ltp: "12,620.00", pct: "+3.44%" },
    { rank: 5, symbol: "BUNGAL", name: "Bungal Hydro Limited", ltp: "468.90", pct: "+3.28%" },
  ],
  losers: [
    { rank: 1, symbol: "NABBC", name: "Narayani Development Bank Limited", ltp: "555.00", pct: "−6.49%" },
    { rank: 2, symbol: "SAPIL", name: "Sarvottam Paints Industries Limited", ltp: "862.00", pct: "−6.30%" },
    { rank: 3, symbol: "ILBS", name: "Infinity Laghubitta Bittiya Sanstha Limited", ltp: "845.00", pct: "−3.76%" },
    { rank: 4, symbol: "MLBLPO", name: "Mahalaxmi Bikas Bank Ltd. Promotor Share", ltp: "195.00", pct: "−2.99%" },
    { rank: 5, symbol: "HLICF", name: "HLI Large Cap Fund", ltp: "8.20", pct: "−2.96%" },
  ],
};

export const MANGSIR_CALENDAR = [
  { day: 1, holiday: false },
  { day: 2, holiday: false },
  { day: 3, holiday: false },
  { day: 4, holiday: false },
  { day: 5, holiday: true },
  { day: 6, holiday: true },
  { day: 7, holiday: false },
  { day: 8, holiday: false },
  { day: 9, holiday: false },
  { day: 10, holiday: false },
  { day: 11, holiday: false },
  { day: 12, holiday: true },
  { day: 13, holiday: true },
  { day: 14, holiday: false },
  { day: 15, holiday: false },
  { day: 16, holiday: false },
  { day: 17, holiday: true },
  { day: 18, holiday: false },
  { day: 19, holiday: true },
  { day: 20, holiday: true },
  { day: 21, holiday: false },
  { day: 22, holiday: false },
  { day: 23, holiday: false },
  { day: 24, holiday: false, today: true },
  { day: 25, holiday: false },
  { day: 26, holiday: true },
  { day: 27, holiday: true },
  { day: 28, holiday: false },
  { day: 29, holiday: false },
];

export const UPCOMING_EVENTS = [
  {
    when: "Today",
    whenNe: "आज",
    day: "24",
    month: "Mangsir",
    title: "World Human Rights Day",
    titleNe: "विश्व मानव अधिकार दिवस",
    weekday: "Thursday",
    isHoliday: false,
  },
  {
    when: "Tomorrow",
    whenNe: "भोलि",
    day: "25",
    month: "Mangsir",
    title: "International Mountain Day",
    titleNe: "अन्तर्राष्ट्रिय पर्वत दिवस",
    weekday: "Friday",
    isHoliday: false,
  },
  {
    when: "in 3 days",
    whenNe: "३ दिनमा",
    day: "27",
    month: "Mangsir",
    title: "Public Holiday",
    titleNe: "सार्वजनिक बिदा",
    weekday: "Sunday",
    isHoliday: true,
  },
];

export interface SurgingStory {
  rank: number;
  title: string;
  category: string;
  stat: string;
  image: string;
  summary: string;
  timeAgo: string;
}

export const SURGING_NEWS: SurgingStory[] = [
  {
    rank: 1,
    title: "Motorcyclist killed after bus hits bike in Gaindakot",
    category: "News",
    stat: "+200% views in 2 hours",
    image: "/assets/fast/surge_highway_nepal.webp",
    summary:
      "Local police in Nawalparasi East reported that a passenger bus collided with a motorcycle along the East-West Highway stretch in Gaindakot earlier this week. Traffic was briefly diverted while authorities cleared the roadway and began an investigation.",
    timeAgo: "Recent",
  },
  {
    rank: 2,
    title: "Finance ministry reshuffles six officials and names new customs chief",
    category: "News",
    stat: "New views in 2 hours",
    image: "/assets/fast/surge_singha_durbar.webp",
    summary:
      "The Ministry of Finance has reassigned six joint-secretaries across revenue, customs, and budget oversight divisions in Singha Durbar as part of its mid-fiscal-year administrative streamlining.",
    timeAgo: "2 hours ago",
  },
  {
    rank: 3,
    title: "Over 10,000 suggestions from seven provinces submitted on school education bill",
    category: "News",
    stat: "New views in 2 hours",
    image: "/assets/fast/news_kathmandu_morning.webp",
    summary:
      "A parliamentary sub-committee compiled more than 10,000 stakeholder recommendations from teachers, local municipalities, and parent associations across all seven provinces regarding teacher tenure and local school governance.",
    timeAgo: "3 hours ago",
  },
  {
    rank: 4,
    title: "Woman wanted on Interpol red notice arrested in UK and returned to Nepal",
    category: "News",
    stat: "391 views in 4 hours",
    image: "/assets/fast/himalayan_cinema_dusk.webp",
    summary:
      "Nepal Police's Interpol National Central Bureau coordinated with UK authorities to repatriate a suspect linked to a cooperative fraud investigation originating in Dharan.",
    timeAgo: "4 hours ago",
  },
];

export const EXPLORE_CARDS = [
  {
    slug: "search",
    name: "Search",
    nameNe: "खोज",
    line: "The Nepali search engine, with AI answers",
    hue: 357,
  },
  {
    slug: "markets",
    name: "Markets",
    nameNe: "बजार",
    line: "NEPSE index, top movers and sectors",
    hue: 214,
  },
  {
    slug: "trends",
    name: "Trends",
    nameNe: "ट्रेन्ड",
    line: "What Nepal is searching right now",
    hue: 16,
  },
  {
    slug: "maps",
    name: "Maps",
    nameNe: "नक्सा",
    line: "Places and businesses near you",
    hue: 196,
  },
  {
    slug: "cricket",
    name: "Cricket",
    nameNe: "क्रिकेट",
    line: "Live scores, with Nepal cricket first",
    hue: 155,
  },
  {
    slug: "cinema",
    name: "Cinema",
    nameNe: "सिनेमा",
    line: "Nepali movies and the stars behind them",
    hue: 332,
  },
  {
    slug: "radio",
    name: "Radio",
    nameNe: "रेडियो",
    line: "Nepali FM stations, live",
    hue: 262,
  },
  {
    slug: "horoscope",
    name: "Horoscope",
    nameNe: "राशिफल",
    line: "Today's rashifal for every sign",
    hue: 40,
  },
];

export const SERVICES_GRID = [
  { slug: "rates", name: "Fuel Prices", desc: "Petrol Rs 200 · Diesel Rs 200", hue: 18 },
  { slug: "rates", name: "Gold & Silver", desc: "Hallmark Rs 255,700/tola", hue: 40 },
  { slug: "patro", name: "Date Converter", desc: "BS ⇄ AD instant converter", hue: 357 },
  { slug: "forex", name: "Forex", desc: "NRB daily exchange rates", hue: 205 },
  { slug: "patro", name: "Saits", desc: "Auspicious Mangsir dates", hue: 34 },
  { slug: "earthquake", name: "Earthquake", desc: "NEMRC seismic alerts", hue: 2 },
  { slug: "maps", name: "Maps", desc: "Nepal places & routes", hue: 195 },
  { slug: "see", name: "SEE Result", desc: "NEB Grade 10 & 12 lookup", hue: 225 },
  { slug: "unicode", name: "Unicode Type", desc: "Romanized to नेपाली", hue: 350 },
  { slug: "unicode", name: "Preeti", desc: "Preeti ⇄ Unicode converter", hue: 270 },
  { slug: "postal", name: "Postal Codes", desc: "All 77 districts ZIP codes", hue: 190 },
  { slug: "patro", name: "Holidays", desc: "2083 BS public holidays", hue: 357 },
  { slug: "browser", name: "SearLok Browser", desc: "Fast tracker-free browser", hue: 357 },
  { slug: "developer", name: "Developers", desc: "APIs & JSON endpoints", hue: 210 },
];

export const HOROSCOPE_SIGNS = [
  { sign: "Mesh", en: "Aries", nep: "मेष", text: "Productive morning for pending agreements; evening travel brings good news from colleagues." },
  { sign: "Brish", en: "Taurus", nep: "वृष", text: "Financial prudence pays off today. Steady progress on long-term creative or study goals." },
  { sign: "Mithun", en: "Gemini", nep: "मिथुन", text: "Clear communication opens a stalled door. Avoid rushing evening household decisions." },
  { sign: "Karkat", en: "Cancer", nep: "कर्कट", text: "Family warmth lifts your mood. A great day to organize finances and clear old tasks." },
  { sign: "Singha", en: "Leo", nep: "सिंह", text: "Confidence shines in team discussions. Balance ambition with patience toward juniors." },
  { sign: "Kanya", en: "Virgo", nep: "कन्या", text: "Attention to detail prevents a costly oversight. Evening walk restores mental clarity." },
  { sign: "Tula", en: "Libra", nep: "तुला", text: "Partnerships feel harmonious. New collaboration offers promising momentum next week." },
  { sign: "Brischik", en: "Scorpio", nep: "वृश्चिक", text: "Deep focus helps you solve a tricky technical or workplace issue effortlessly." },
  { sign: "Dhanu", en: "Sagittarius", nep: "धनु", text: "Curiosity leads to an inspiring conversation. Good day for planning upcoming travel." },
  { sign: "Makar", en: "Capricorn", nep: "मकर", text: "Disciplined work earns recognition from seniors. Keep evening commitments light." },
  { sign: "Kumbha", en: "Aquarius", nep: "कुम्भ", text: "Fresh ideas flow naturally. Share your proposal before afternoon wrap-up." },
  { sign: "Meen", en: "Pisces", nep: "मीन", text: "Intuition guides you well in personal matters. Take time for rest and reflection." },
];

export const RADIO_STATIONS = [
  { id: "radio-nepal", name: "Radio Nepal", freq: "100.0 MHz", city: "Kathmandu", program: "National Evening Bulletin" },
  { id: "kantipur", name: "Kantipur FM", freq: "96.1 MHz", city: "Kathmandu", program: "Drive Time Nepal" },
  { id: "hits", name: "Hits FM", freq: "91.2 MHz", city: "Kathmandu", program: "Evening Acoustics" },
  { id: "ujyaalo", name: "Ujyaalo 90 Network", freq: "90.0 MHz", city: "Lalitpur", program: "Kayakairan Live" },
];

export interface TrendingSearchItem {
  query: string;
  badge: string;
  category: string;
  volume: string;
}

export const VERY_TRENDING_NEPAL: TrendingSearchItem[] = [
  { query: "Nepal Premier League live score", badge: "🔥 Live", category: "Cricket", volume: "240K+" },
  { query: "Gold price in Nepal today", badge: "📈 +480%", category: "Market", volume: "185K+" },
  { query: "NEPSE live index & top gainers", badge: "⚡ Surge", category: "Market", volume: "140K+" },
  { query: "Today's Nepali Patro & Special Observance", badge: "📅 Today", category: "Daily", volume: "110K+" },
  { query: "Kathmandu cold wave & fog alert", badge: "🌫️ Alert", category: "Weather", volume: "95K+" },
  { query: "IPO results & upcoming Nepal IPOs", badge: "🔥 Hot", category: "Finance", volume: "88K+" },
  { query: "School education bill Nepal updates", badge: "📰 Breaking", category: "News", volume: "76K+" },
  { query: "NRB Forex exchange rate today", badge: "💱 Live", category: "Rates", volume: "64K+" },
];

export const VERY_TRENDING_GLOBAL: TrendingSearchItem[] = [
  { query: "Gemini AI latest features & benchmarks", badge: "🚀 Viral", category: "AI & Tech", volume: "3.4M+" },
  { query: "UEFA Champions League fixtures & scores", badge: "⚽ Matchday", category: "Sports", volume: "2.8M+" },
  { query: "Bitcoin price live & crypto rally", badge: "📈 +520%", category: "Crypto", volume: "1.9M+" },
  { query: "iPhone & flagship smartphones 2026", badge: "🔥 Trending", category: "Tech", volume: "1.5M+" },
  { query: "New Hollywood & Bollywood releases Dec 2026", badge: "🎬 Hot", category: "Cinema", volume: "1.2M+" },
  { query: "International Mountain Day", badge: "🏔️ Today", category: "World", volume: "980K+" },
  { query: "Nvidia & global tech stock market", badge: "⚡ Live", category: "Markets", volume: "870K+" },
  { query: "Top AI coding tools & agents 2026", badge: "💻 Breakout", category: "Tech", volume: "740K+" },
];

export const TRENDING_SEARCHES = [
  ...VERY_TRENDING_NEPAL.slice(0, 4).map((t) => t.query),
  ...VERY_TRENDING_GLOBAL.slice(0, 4).map((t) => t.query),
];

export const TRENDING_HASHTAGS = [
  { tag: "#NepalPremierLeague", posts: "4.8k posts" },
  { tag: "#NEPSE", posts: "2.4k posts" },
  { tag: "#GoldRateNepal", posts: "1.9k posts" },
  { tag: "#AI2026", posts: "3.1k posts" },
  { tag: "#KathmanduWeather", posts: "1.5k posts" },
];

export interface SearchIndexItem {
  id: string;
  title: string;
  url: string;
  snippet: string;
  category: "Service" | "Market" | "News" | "Calendar" | "Web";
  keywords: string[];
  actionTool?: string;
}

export const SEARCH_INDEX: SearchIndexItem[] = [
  {
    id: "si-nepse",
    title: "NEPSE Live Index — Real-Time Nepal Stock Exchange",
    url: "searlok.com/nepse",
    snippet: "Live Nepal Stock Exchange (NEPSE) index, daily change, turnover, shares traded, market breadth, top gainers and top losers.",
    category: "Market",
    keywords: ["nepse", "share", "stock", "market", "mabel", "nabbc", "turnover", "index"],
    actionTool: "nepse",
  },
  {
    id: "si-patro",
    title: "SearLok Live Nepali Patro — 2083 BS Calendar & Converter",
    url: "searlok.com/miti",
    snippet: "Live Bikram Sambat (BS) and Gregorian (AD) Patro updated automatically for Nepal time, including tithi, daily special observances, and upcoming holidays.",
    category: "Calendar",
    keywords: ["patro", "miti", "calendar", "mangsir", "2083", "date", "holiday", "tithi", "today", "special"],
    actionTool: "patro",
  },
  {
    id: "si-rates",
    title: "Today's Fuel, LPG & Gold Rates in Nepal",
    url: "searlok.com/gold",
    snippet: "Gold Hallmark: Rs 255,700 per tola · Silver: Rs 3,180 per tola · Petrol: Rs 200.00/L · Diesel: Rs 200.00/L · LPG: Rs 2,060.00/cylinder.",
    category: "Market",
    keywords: ["gold", "silver", "petrol", "diesel", "fuel", "lpg", "rate", "price", "sun"],
    actionTool: "rates",
  },
  {
    id: "si-weather",
    title: "Nepal Weather Forecast — Kathmandu 14°C (Fog)",
    url: "searlok.com/weather",
    snippet: "Kathmandu 14°C Foggy (Feels 13°C, 67% humidity, Sunset 5:09 PM). Pokhara 17°C Clear, Biratnagar 20°C Mist, Bharatpur 18°C.",
    category: "Service",
    keywords: ["weather", "kathmandu", "pokhara", "biratnagar", "forecast", "temperature", "mausam"],
    actionTool: "weather",
  },
  {
    id: "si-unicode",
    title: "Nepali Unicode Typing & Preeti Converter",
    url: "searlok.com/tools/nepali-typing",
    snippet: "Type in Romanized English and convert instantly into Nepali Unicode Devanagari text, or convert legacy Preeti font text cleanly.",
    category: "Service",
    keywords: ["unicode", "preeti", "nepali", "typing", "font", "converter"],
    actionTool: "unicode",
  },
  ...SURGING_NEWS.map((n) => ({
    id: `news-${n.rank}`,
    title: n.title,
    url: `searlok.com/news/${n.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 42)}`,
    snippet: n.summary,
    category: "News" as const,
    keywords: n.title.toLowerCase().split(/\s+/).concat(["news", "nepal", "surging"]),
    actionTool: `news-${n.rank}`,
  })),
  {
    id: "si-bhotu",
    title: "PUNTE (पुन्टे) — Nepali & English AI Assistant",
    url: "searlok.com/punte",
    snippet: "Ask PUNTE (पुन्टे) anything in Nepali, Romanized Nepali, or English with live SearLok Nepal data for Patro, NEPSE, weather, and daily rates.",
    category: "Service",
    keywords: ["punte", "पुन्टे", "ai", "ask", "assistant", "chat", "nepali"],
    actionTool: "bhotu",
  },
  {
    id: "si-browser",
    title: "SearLok Browser — Fast, Private Web Browser",
    url: "browser.searlok.tld",
    snippet: "Download SearLok Browser for macOS, Windows, Linux, and Android with built-in tracker blocking, split tabs, and native SearLok search.",
    category: "Service",
    keywords: ["browser", "searlok browser", "download", "chrome alternative", "privacy browser"],
    actionTool: "browser",
  },
  {
    id: "si-about",
    title: "About SearLok — Nepal's Search Engine & Internet Portal",
    url: "searlok.com/about",
    snippet: "SearLok is Nepal's homegrown search engine and digital portal supporting English and Nepali.",
    category: "Web",
    keywords: ["searlok", "search", "engine", "nepal", "about"],
  },
];

export const COPY = {
  en: {
    searchPlaceholder: "Search SearLok & live web",
    goodEvening: "Good evening",
    goodMorning: "Good morning",
    goodDay: "Good afternoon",
    goodNight: "Good night",
    discover: "Discover",
    search: "Search",
    signIn: "Sign In",
    madeInNepal: "Made in Nepal",
    introTitle: "Search, news, markets and PUNTE (पुन्टे).",
    introSub: "One Nepali home, in Nepali and English.",
    exploreNiguro: "Explore SearLok",
    allInOne: "all in one",
    allServices: "All services",
    upcomingDays: "Upcoming days",
    seeAll: "See all",
    holidays: "Holidays",
    auspiciousTimes: "Auspicious times",
    surgingNow: "Surging now",
    surgingSub: "Most read in the last 4 hours",
    learnMore: "Learn more",
    customizeHome: "Customize home",
    footerTagline: "First real search engine of Nepal.",
    askBhotu: "Ask PUNTE (पुन्टे)",
  },
  ne: {
    searchPlaceholder: "सर्चलोक र वेबमा खोज्नुहोस्",
    goodEvening: "शुभ सन्ध्या",
    goodMorning: "शुभ प्रभात",
    goodDay: "शुभ दिन",
    goodNight: "शुभ रात्री",
    discover: "डिस्कभर",
    search: "खोज",
    signIn: "साइन इन",
    madeInNepal: "नेपालमा निर्मित",
    introTitle: "खोज, समाचार, बजार र पुन्टे (PUNTE)।",
    introSub: "नेपाली र अङ्ग्रेजी दुवैमा एउटै नेपाली घर।",
    exploreNiguro: "सर्चलोक एक्सप्लोर गर्नुहोस्",
    allInOne: "सबै एउटैमा",
    allServices: "सबै सेवाहरू",
    upcomingDays: "आगामी दिनहरू",
    seeAll: "सबै हेर्नुहोस्",
    holidays: "बिदाहरू",
    auspiciousTimes: "शुभ साइतहरू",
    surgingNow: "अहिले ट्रेन्डिङ",
    surgingSub: "पछिल्लो ४ घण्टामा धेरै पढिएका",
    learnMore: "थप जान्नुहोस्",
    customizeHome: "होमपेज सजाउनुहोस्",
    footerTagline: "नेपालको पहिलो वास्तविक सर्च इन्जिन।",
    askBhotu: "पुन्टे (PUNTE) सँग सोध्नुहोस्",
  },
};
