import { useState, useEffect } from "react";

// Verified Bikram Sambat month day counts (Baishakh = index 0 .. Chaitra = index 11)
export const BS_MONTH_DAYS: Record<number, number[]> = {
  2080: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
  2081: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
  2082: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2083: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2084: [31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 30, 30],
  2085: [31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 29, 31],
};

export const BS_MONTHS_EN = [
  "Baishakh",
  "Jestha",
  "Ashadh",
  "Shrawan",
  "Bhadra",
  "Ashwin",
  "Kartik",
  "Mangsir",
  "Poush",
  "Magh",
  "Falgun",
  "Chaitra",
];

export const BS_MONTHS_NE = [
  "वैशाख",
  "जेठ",
  "असार",
  "श्रावण",
  "भाद्र",
  "आश्विन",
  "कार्तिक",
  "मंसिर",
  "पौष",
  "माघ",
  "फाल्गुन",
  "चैत्र",
];

export const AD_MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export const WEEKDAYS_EN = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export const WEEKDAYS_ROMAN = [
  "Aaitabar",
  "Sombar",
  "Mangalbar",
  "Budhabar",
  "Bihibar",
  "Shukrabar",
  "Shanibar",
];

export const WEEKDAYS_NE = [
  "आइतबार",
  "सोमबार",
  "मंगलबार",
  "बुधबार",
  "बिहीबार",
  "शुक्रबार",
  "शनिबार",
];

const DEVANAGARI_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];

export function toDevanagariDigits(val: number | string): string {
  return String(val).replace(/[0-9]/g, (d) => DEVANAGARI_DIGITS[Number(d)] ?? d);
}

// Verified anchor: 24 Mangsir, 2083 BS (month 8, day 24) == 2026-12-10 AD (Thursday)
const ANCHOR_BS = { year: 2083, month: 8, day: 24 };
const ANCHOR_AD_UTC = Date.UTC(2026, 11, 10); // Dec 10, 2026
const MS_PER_DAY = 86_400_000;

export function getBsMonthLength(bsYear: number, bsMonth: number): number {
  const arr = BS_MONTH_DAYS[bsYear] || BS_MONTH_DAYS[2083];
  return arr[(bsMonth - 1 + 12) % 12] ?? 30;
}

export interface BsDate {
  year: number;
  month: number; // 1..12
  day: number; // 1..32
}

export interface AdDate {
  year: number;
  month: number; // 1..12
  day: number; // 1..31
  weekday: number; // 0=Sun..6=Sat
}

export function adToBs(adYear: number, adMonth: number, adDay: number): BsDate {
  const targetUtc = Date.UTC(adYear, adMonth - 1, adDay);
  let diffDays = Math.round((targetUtc - ANCHOR_AD_UTC) / MS_PER_DAY);

  let y = ANCHOR_BS.year;
  let m = ANCHOR_BS.month;
  let d = ANCHOR_BS.day;

  while (diffDays > 0) {
    const len = getBsMonthLength(y, m);
    const rem = len - d;
    if (diffDays <= rem) {
      d += diffDays;
      diffDays = 0;
    } else {
      diffDays -= rem + 1;
      d = 1;
      m += 1;
      if (m > 12) {
        m = 1;
        y += 1;
      }
    }
  }

  while (diffDays < 0) {
    if (-diffDays < d) {
      d += diffDays;
      diffDays = 0;
    } else {
      diffDays += d;
      m -= 1;
      if (m < 1) {
        m = 12;
        y -= 1;
      }
      d = getBsMonthLength(y, m);
    }
  }

  return { year: y, month: m, day: d };
}

export function bsToAd(bsYear: number, bsMonth: number, bsDay: number): AdDate {
  let y = ANCHOR_BS.year;
  let m = ANCHOR_BS.month;
  let d = ANCHOR_BS.day;
  let offsetDays = 0;

  const targetKey = bsYear * 10000 + bsMonth * 100 + bsDay;
  const anchorKey = y * 10000 + m * 100 + d;

  if (targetKey > anchorKey) {
    while (y < bsYear || m < bsMonth || (y === bsYear && m === bsMonth && d < bsDay)) {
      if (y === bsYear && m === bsMonth) {
        offsetDays += bsDay - d;
        d = bsDay;
      } else {
        offsetDays += getBsMonthLength(y, m) - d + 1;
        d = 1;
        m += 1;
        if (m > 12) {
          m = 1;
          y += 1;
        }
      }
    }
  } else if (targetKey < anchorKey) {
    while (y > bsYear || m > bsMonth || (y === bsYear && m === bsMonth && d > bsDay)) {
      if (y === bsYear && m === bsMonth) {
        offsetDays -= d - bsDay;
        d = bsDay;
      } else {
        offsetDays -= d;
        m -= 1;
        if (m < 1) {
          m = 12;
          y -= 1;
        }
        d = getBsMonthLength(y, m);
      }
    }
  }

  const dt = new Date(ANCHOR_AD_UTC + offsetDays * MS_PER_DAY);
  return {
    year: dt.getUTCFullYear(),
    month: dt.getUTCMonth() + 1,
    day: dt.getUTCDate(),
    weekday: dt.getUTCDay(),
  };
}

export interface SpecialDayInfo {
  title: string;
  titleNe: string;
  description: string;
  descriptionNe: string;
  isHoliday: boolean;
  category: "Festival" | "Observance" | "Public Holiday" | "National" | "Daily";
}

// BS fixed/seasonal events keyed by "month-day" (e.g., "8-28" = Mangsir 28)
const BS_EVENTS_BY_MONTH_DAY: Record<string, SpecialDayInfo> = {
  "1-1": {
    title: "Nepali New Year (Navabarsha)",
    titleNe: "नेपाली नयाँ वर्ष",
    description: "First day of Baishakh — celebrating Bikram Sambat New Year across Nepal.",
    descriptionNe: "वैशाख १ — देशभर हर्षोल्लासका साथ नयाँ वर्ष मनाइँदै।",
    isHoliday: true,
    category: "Public Holiday",
  },
  "1-11": {
    title: "Loktantra Diwas (Democracy Day)",
    titleNe: "लोकतन्त्र दिवस",
    description: "Commemorating the restoration of democracy in Nepal.",
    descriptionNe: "नेपालमा लोकतन्त्र स्थापनाको स्मरण दिवस।",
    isHoliday: false,
    category: "National",
  },
  "8-4": {
    title: "Haribodhini Ekadashi & Tulasi Bibah",
    titleNe: "हरिबोधिनी एकादशी र तुलसी विवाह",
    description: "Sacred Hindu observance marking the awakening of Lord Vishnu.",
    descriptionNe: "भगवान विष्णुको पूजा र तुलसी विवाहको पावन दिन।",
    isHoliday: false,
    category: "Festival",
  },
  "8-8": {
    title: "Sakimana Punhi & Guru Nanak Jayanti",
    titleNe: "सकिमना पुन्हि र गुरु नानक जयन्ती",
    description: "Traditional Newa harvest festival and birth anniversary of Guru Nanak.",
    descriptionNe: "सकिमना पुन्हि तथा गुरु नानक देवको जन्मजयन्ती।",
    isHoliday: false,
    category: "Festival",
  },
  "8-21": {
    title: "Bala Chaturdashi",
    titleNe: "बाला चतुर्दशी",
    description: "Shatbij scattering at Pashupatinath and sacred shrines in memory of ancestors.",
    descriptionNe: "पशुपतिनाथ लगायत शिवालयहरूमा शतबीज छर्ने पर्व।",
    isHoliday: false,
    category: "Festival",
  },
  "8-28": {
    title: "Bibah Panchami (Janakpur Mela)",
    titleNe: "विवाह पञ्चमी",
    description: "Grand celebration of Lord Ram and Sita's wedding in Janakpurdham.",
    descriptionNe: "जनकपुरधाममा राम-सीता विवाह उत्सव तथा मेला।",
    isHoliday: false,
    category: "Festival",
  },
  "9-9": {
    title: "Yomari Punhi & Udhauli Parba",
    titleNe: "योमरी पुन्हि र उधौली पर्व",
    description: "Newa festival of steamed yomari dumplings, Kirat Udhauli, and Jyapu Diwas.",
    descriptionNe: "योमरी पुन्हि, किरात उधौली पर्व, धान्य पूर्णिमा र ज्यापु दिवस।",
    isHoliday: true,
    category: "Public Holiday",
  },
  "9-15": {
    title: "Tamu Lhochar",
    titleNe: "तमु ल्होसार",
    description: "New Year celebration of the Gurung (Tamu) community across Nepal.",
    descriptionNe: "गुरुङ समुदायको महान पर्व तमु ल्होसार।",
    isHoliday: true,
    category: "Public Holiday",
  },
  "9-27": {
    title: "Prithvi Jayanti & National Unity Day",
    titleNe: "पृथ्वी जयन्ती तथा राष्ट्रिय एकता दिवस",
    description: "Birth anniversary of King Prithvi Narayan Shah, unifier of modern Nepal.",
    descriptionNe: "राष्ट्रनिर्माता श्री ५ बडामहाराजाधिराज पृथ्वी नारायण शाहको जन्मजयन्ती।",
    isHoliday: true,
    category: "National",
  },
  "10-1": {
    title: "Maghe Sankranti / Maghi Festival",
    titleNe: "माघे संक्रान्ति / माघी पर्व",
    description: "Harvest & winter solstice festival celebrated with ghee, chaku, tarul, and Maghi.",
    descriptionNe: "घ्यू, चाकु, तरुल र तिलको लड्डु खाई मनाइने माघे संक्रान्ति र थारू समुदायको माघी।",
    isHoliday: true,
    category: "Public Holiday",
  },
  "10-2": {
    title: "National Earthquake Safety Day",
    titleNe: "राष्ट्रिय भूकम्प सुरक्षा दिवस",
    description: "Raising awareness for resilient infrastructure and disaster preparedness in Nepal.",
    descriptionNe: "भूकम्प प्रतिरोधी संरचना र विपद् पूर्वतयारी सचेतना दिवस।",
    isHoliday: false,
    category: "National",
  },
  "10-8": {
    title: "Sri Swasthani Vrata Katha Begins",
    titleNe: "श्री स्वस्थानी व्रतकथा प्रारम्भ",
    description: "Month-long sacred storytelling and Magh Snan begins across Nepal.",
    descriptionNe: "माघ स्नान तथा एकमहिने श्री स्वस्थानी व्रतकथा आरम्भ।",
    isHoliday: false,
    category: "Festival",
  },
  "10-16": {
    title: "Martyrs' Day (Sahid Diwas)",
    titleNe: "शहीद दिवस",
    description: "Honoring the brave martyrs who sacrificed their lives for Nepal's freedom.",
    descriptionNe: "देश र जनताका लागि बलिदान दिने अमर शहीदहरूप्रति श्रद्धाञ्जली अर्पण।",
    isHoliday: true,
    category: "Public Holiday",
  },
  "10-24": {
    title: "Sonam Lhosar",
    titleNe: "सोनाम ल्होसार",
    description: "New Year festival celebrated by the Tamang community.",
    descriptionNe: "तामाङ समुदायको नयाँ वर्ष सोनाम ल्होसार।",
    isHoliday: true,
    category: "Public Holiday",
  },
  "10-28": {
    title: "Basanta Panchami / Saraswati Puja",
    titleNe: "वसन्त पञ्चमी / सरस्वती पूजा",
    description: "Festival of knowledge, music, arts, and spring worship of Goddess Saraswati.",
    descriptionNe: "विद्याकी देवी सरस्वतीको पूजा तथा अक्षरारम्भ गर्ने शुभ दिन।",
    isHoliday: false,
    category: "Festival",
  },
  "11-7": {
    title: "National Democracy Day (Prajatantra Diwas)",
    titleNe: "राष्ट्रिय प्रजातन्त्र दिवस",
    description: "Commemorating Falgun 7 and the dawn of democracy in Nepal.",
    descriptionNe: "फाल्गुन ७ — राष्ट्रिय प्रजातन्त्र दिवस।",
    isHoliday: true,
    category: "Public Holiday",
  },
};

// AD international/special observances keyed by "month-day"
const AD_EVENTS_BY_MONTH_DAY: Record<string, SpecialDayInfo> = {
  "1-1": {
    title: "English New Year",
    titleNe: "अङ्ग्रेजी नयाँ वर्ष",
    description: "Global celebration of the new Gregorian calendar year.",
    descriptionNe: "विश्वभर अङ्ग्रेजी नयाँ वर्ष मनाइँदै।",
    isHoliday: false,
    category: "Observance",
  },
  "12-10": {
    title: "World Human Rights Day",
    titleNe: "विश्व मानव अधिकार दिवस",
    description: "Commemorating the Universal Declaration of Human Rights globally.",
    descriptionNe: "विश्वव्यापी मानव अधिकार घोषणापत्रको सम्झनामा मनाइने दिवस।",
    isHoliday: false,
    category: "Observance",
  },
  "12-11": {
    title: "International Mountain Day",
    titleNe: "अन्तर्राष्ट्रिय पर्वत दिवस",
    description: "Celebrating sustainable mountain conservation & Himalayan communities across Nepal.",
    descriptionNe: "हिमाली पर्यावरण संरक्षण र पर्वतीय समुदायको सम्मानमा मनाइने दिवस।",
    isHoliday: false,
    category: "Observance",
  },
  "12-12": {
    title: "Universal Health Coverage Day",
    titleNe: "विश्व स्वास्थ्य कभरेज दिवस",
    description: "Promoting accessible healthcare and wellness for communities everywhere.",
    descriptionNe: "सबैका लागि सुलभ स्वास्थ्य सेवाको प्रवर्द्धन गर्ने दिवस।",
    isHoliday: false,
    category: "Observance",
  },
  "12-18": {
    title: "International Migrants Day",
    titleNe: "अन्तर्राष्ट्रिय आप्रवासी दिवस",
    description: "Recognizing the contributions and rights of Nepali & global migrant workers.",
    descriptionNe: "आप्रवासी श्रमिकहरूको योगदान र अधिकारको सम्मान गर्ने दिवस।",
    isHoliday: false,
    category: "Observance",
  },
  "12-21": {
    title: "Winter Solstice (Shortest Day)",
    titleNe: "शिशिर अयनान्त (वर्षको छोटो दिन)",
    description: "Astronomical start of winter in the Northern Hemisphere.",
    descriptionNe: "उत्तरी गोलार्धमा हिउँदको औपचारिक सुरुवात र वर्षको छोटो दिन।",
    isHoliday: false,
    category: "Observance",
  },
  "12-25": {
    title: "Christmas Day",
    titleNe: "क्रिसमस डे",
    description: "Public holiday in Nepal celebrating Christmas with goodwill and festivities.",
    descriptionNe: "नेपालमा सार्वजनिक बिदा — क्रिसमस पर्वको शुभकामना।",
    isHoliday: true,
    category: "Public Holiday",
  },
};

export function getSpecialForDate(bs: BsDate, ad: AdDate): SpecialDayInfo {
  const bsKey = `${bs.month}-${bs.day}`;
  const adKey = `${ad.month}-${ad.day}`;

  if (BS_EVENTS_BY_MONTH_DAY[bsKey]) {
    return BS_EVENTS_BY_MONTH_DAY[bsKey];
  }
  if (AD_EVENTS_BY_MONTH_DAY[adKey]) {
    return AD_EVENTS_BY_MONTH_DAY[adKey];
  }
  if (ad.weekday === 6) {
    return {
      title: "Saturday Weekend Holiday",
      titleNe: "शनिबार सार्वजनिक बिदा",
      description: "Weekly public holiday across Nepal — a restful weekend day.",
      descriptionNe: "नेपालभर साप्ताहिक बिदा (शनिबार)।",
      isHoliday: true,
      category: "Public Holiday",
    };
  }
  const monthName = BS_MONTHS_EN[bs.month - 1];
  const monthNameNe = BS_MONTHS_NE[bs.month - 1];
  return {
    title: `${monthName} ${bs.day} · Auspicious Daily Panchang`,
    titleNe: `${toDevanagariDigits(bs.day)} ${monthNameNe} · आजको पञ्चाङ्ग`,
    description: `Regular working day in Nepal (${WEEKDAYS_EN[ad.weekday]}). Ideal for daily work, study, and travel.`,
    descriptionNe: `${WEEKDAYS_NE[ad.weekday]} — दैनिक कार्य, अध्ययन र यात्राका लागि शुभ दिन।`,
    isHoliday: false,
    category: "Daily",
  };
}

export interface NepalNowParts {
  adYear: number;
  adMonth: number;
  adDay: number;
  weekday: number;
  hour24: number;
  minute: number;
  clock12: string;
}

export function getNepalNowParts(now: Date = new Date()): NepalNowParts {
  try {
    const fmt = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kathmandu",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    const parts = fmt.formatToParts(now);
    const get = (type: string) => Number(parts.find((p) => p.type === type)?.value || 0);
    const adYear = get("year");
    const adMonth = get("month");
    const adDay = get("day");
    const hour24 = get("hour") % 24;
    const minute = get("minute");
    const weekday = new Date(Date.UTC(adYear, adMonth - 1, adDay)).getUTCDay();

    const h12 = hour24 % 12 || 12;
    const ampm = hour24 >= 12 ? "PM" : "AM";
    const clock12 = `${String(h12).padStart(2, "0")}:${String(minute).padStart(2, "0")} ${ampm}`;

    return { adYear, adMonth, adDay, weekday, hour24, minute, clock12 };
  } catch {
    const utcMs = now.getTime() + 345 * 60 * 1000;
    const d = new Date(utcMs);
    const hour24 = d.getUTCHours();
    const minute = d.getUTCMinutes();
    const h12 = hour24 % 12 || 12;
    const ampm = hour24 >= 12 ? "PM" : "AM";
    return {
      adYear: d.getUTCFullYear(),
      adMonth: d.getUTCMonth() + 1,
      adDay: d.getUTCDate(),
      weekday: d.getUTCDay(),
      hour24,
      minute,
      clock12: `${String(h12).padStart(2, "0")}:${String(minute).padStart(2, "0")} ${ampm}`,
    };
  }
}

function estimateNepalSambatAndTithi(ad: AdDate, bs: BsDate) {
  // Nepal Sambat starts around Kartik Shukla Pratipada (Oct/Nov), currently 1147
  const nsYear = ad.year - 879;

  // Approximate lunar age from known New Moon (2026-12-09 ~ Margashirsha Amavasya -> Dec 10 Shukla Pratipada, Dec 11 Shukla Dwitiya)
  const refNewMoonUtc = Date.UTC(2026, 11, 9);
  const currUtc = Date.UTC(ad.year, ad.month - 1, ad.day);
  const synodic = 29.530588;
  const daysSince = (currUtc - refNewMoonUtc) / MS_PER_DAY;
  const lunarDay = (((daysSince % synodic) + synodic) % synodic);
  const tithiIdx = Math.min(29, Math.max(0, Math.floor(lunarDay))); // 0..29

  const tithiNamesEn = [
    "Pratipada", "Dwitiya", "Tritiya", "Chaturthi", "Panchami",
    "Shashthi", "Saptami", "Ashtami", "Navami", "Dashami",
    "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi", "Purnima",
    "Pratipada", "Dwitiya", "Tritiya", "Chaturthi", "Panchami",
    "Shashthi", "Saptami", "Ashtami", "Navami", "Dashami",
    "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi", "Amavasya",
  ];
  const tithiNamesNe = [
    "प्रतिपदा", "द्वितीया", "तृतीया", "चतुर्थी", "पञ्चमी",
    "षष्ठी", "सप्तमी", "अष्टमी", "नवमी", "दशमी",
    "एकादशी", "द्वादशी", "त्रयोदशी", "चतुर्दशी", "पूर्णिमा",
    "प्रतिपदा", "द्वितीया", "तृतीया", "चतुर्थी", "पञ्चमी",
    "षष्ठी", "सप्तमी", "अष्टमी", "नवमी", "दशमी",
    "एकादशी", "द्वादशी", "त्रयोदशी", "चतुर्दशी", "औँसी",
  ];
  const pakshaEn = tithiIdx < 15 ? "Shukla Paksha" : "Krishna Paksha";
  const pakshaNe = tithiIdx < 15 ? "शुक्लपक्ष" : "कृष्णपक्ष";
  const lunarMonthNe = [
    "वैशाख", "ज्येष्ठ", "आषाढ", "श्रावण", "भाद्रपद", "आश्विन",
    "कार्तिक", "मार्गशीर्ष", "पौष", "माघ", "फाल्गुण", "चैत्र",
  ][bs.month - 1];

  return {
    nsYear,
    tithiLineEn: `${pakshaEn}, ${tithiNamesEn[tithiIdx]}`,
    tithiLineNe: `${lunarMonthNe} ${pakshaNe} ${tithiNamesNe[tithiIdx]}`,
  };
}

export interface LiveCalendarSnapshot {
  bs: BsDate;
  ad: AdDate;
  bsMonthName: string;
  bsMonthNameNe: string;
  bsShort: string;
  bsShortNe: string;
  bsFull: string;
  bsFullNe: string;
  adFormatted: string;
  adFormattedNe: string;
  weekdayEn: string;
  weekdayRoman: string;
  weekdayNe: string;
  clock12: string;
  hour24: number;
  nepalSambat: number;
  tithiLineEn: string;
  tithiLineNe: string;
  specialToday: SpecialDayInfo;
}

export function getTodayNepaliCalendar(now: Date = new Date()): LiveCalendarSnapshot {
  const np = getNepalNowParts(now);
  const bs = adToBs(np.adYear, np.adMonth, np.adDay);
  const ad: AdDate = {
    year: np.adYear,
    month: np.adMonth,
    day: np.adDay,
    weekday: np.weekday,
  };
  const bsMonthName = BS_MONTHS_EN[bs.month - 1];
  const bsMonthNameNe = BS_MONTHS_NE[bs.month - 1];
  const specialToday = getSpecialForDate(bs, ad);
  const { nsYear, tithiLineEn, tithiLineNe } = estimateNepalSambatAndTithi(ad, bs);

  return {
    bs,
    ad,
    bsMonthName,
    bsMonthNameNe,
    bsShort: `${bs.day} ${bsMonthName}`,
    bsShortNe: `${toDevanagariDigits(bs.day)} ${bsMonthNameNe}`,
    bsFull: `${bs.day} ${bsMonthName}, ${bs.year} BS`,
    bsFullNe: `${toDevanagariDigits(bs.day)} ${bsMonthNameNe}, ${toDevanagariDigits(bs.year)}`,
    adFormatted: `${AD_MONTHS_SHORT[ad.month - 1]} ${ad.day}, ${ad.year}`,
    adFormattedNe: `${toDevanagariDigits(ad.day)} ${AD_MONTHS_SHORT[ad.month - 1]} ${toDevanagariDigits(ad.year)}`,
    weekdayEn: WEEKDAYS_EN[ad.weekday],
    weekdayRoman: WEEKDAYS_ROMAN[ad.weekday],
    weekdayNe: WEEKDAYS_NE[ad.weekday],
    clock12: np.clock12,
    hour24: np.hour24,
    nepalSambat: nsYear,
    tithiLineEn,
    tithiLineNe,
    specialToday,
  };
}

export interface CalendarCell {
  day: number;
  bsYear: number;
  bsMonth: number;
  ad: AdDate;
  isToday: boolean;
  isHoliday: boolean;
  special: SpecialDayInfo;
  hasEventBadge: boolean;
}

export function buildBsMonthCalendar(
  bsYear: number,
  bsMonth: number,
  todayBs: BsDate
): { startOffset: number; days: CalendarCell[]; monthName: string; monthNameNe: string } {
  const firstAd = bsToAd(bsYear, bsMonth, 1);
  const startOffset = firstAd.weekday; // 0=Sun..6=Sat
  const totalDays = getBsMonthLength(bsYear, bsMonth);
  const days: CalendarCell[] = [];

  for (let d = 1; d <= totalDays; d++) {
    const ad = bsToAd(bsYear, bsMonth, d);
    const bsObj: BsDate = { year: bsYear, month: bsMonth, day: d };
    const special = getSpecialForDate(bsObj, ad);
    const isToday =
      todayBs.year === bsYear && todayBs.month === bsMonth && todayBs.day === d;
    const isHoliday = ad.weekday === 6 || special.isHoliday;
    const hasEventBadge = special.category !== "Daily";

    days.push({
      day: d,
      bsYear,
      bsMonth,
      ad,
      isToday,
      isHoliday,
      special,
      hasEventBadge,
    });
  }

  return {
    startOffset,
    days,
    monthName: BS_MONTHS_EN[bsMonth - 1],
    monthNameNe: BS_MONTHS_NE[bsMonth - 1],
  };
}

export interface UpcomingEventItem {
  offsetDays: number;
  when: string;
  whenNe: string;
  day: string;
  month: string;
  monthNe: string;
  title: string;
  titleNe: string;
  description: string;
  weekday: string;
  weekdayNe: string;
  adLabel: string;
  isHoliday: boolean;
}

export function getUpcomingNepaliEvents(
  now: Date = new Date(),
  limit = 4
): UpcomingEventItem[] {
  const np = getNepalNowParts(now);
  const baseUtc = Date.UTC(np.adYear, np.adMonth - 1, np.adDay);
  const events: UpcomingEventItem[] = [];

  for (let offset = 0; offset <= 55 && events.length < limit; offset++) {
    const dt = new Date(baseUtc + offset * MS_PER_DAY);
    const ad: AdDate = {
      year: dt.getUTCFullYear(),
      month: dt.getUTCMonth() + 1,
      day: dt.getUTCDate(),
      weekday: dt.getUTCDay(),
    };
    const bs = adToBs(ad.year, ad.month, ad.day);
    const bsKey = `${bs.month}-${bs.day}`;
    const adKey = `${ad.month}-${ad.day}`;
    const specific = BS_EVENTS_BY_MONTH_DAY[bsKey] || AD_EVENTS_BY_MONTH_DAY[adKey];
    const isSat = ad.weekday === 6;

    if (offset === 0 || specific || (isSat && offset <= 6)) {
      const info = specific || getSpecialForDate(bs, ad);
      const when =
        offset === 0
          ? "Today"
          : offset === 1
          ? "Tomorrow"
          : `in ${offset} days`;
      const whenNe =
        offset === 0
          ? "आज"
          : offset === 1
          ? "भोलि"
          : `${toDevanagariDigits(offset)} दिनमा`;

      events.push({
        offsetDays: offset,
        when,
        whenNe,
        day: String(bs.day),
        month: BS_MONTHS_EN[bs.month - 1],
        monthNe: BS_MONTHS_NE[bs.month - 1],
        title: info.title,
        titleNe: info.titleNe,
        description: info.description,
        weekday: WEEKDAYS_EN[ad.weekday],
        weekdayNe: WEEKDAYS_NE[ad.weekday],
        adLabel: `${AD_MONTHS_SHORT[ad.month - 1]} ${ad.day}`,
        isHoliday: info.isHoliday || isSat,
      });
    }
  }

  return events;
}

export function useLiveNepalCalendar(): LiveCalendarSnapshot {
  const [snapshot, setSnapshot] = useState<LiveCalendarSnapshot>(() =>
    getTodayNepaliCalendar()
  );

  useEffect(() => {
    const refresh = () => setSnapshot(getTodayNepaliCalendar());
    const id = window.setInterval(refresh, 30_000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  return snapshot;
}
