export type AppLanguage = 'ur' | 'en';
export type NumeralSystem = 'latin' | 'arabic';

export const HIJRI_MONTHS = [
  { num: 1, en: 'Muharram', badgeEn: 'Muh.', ur: 'محرم الحرام', badgeUr: 'محرم', ar: 'مُحَرَّم' },
  { num: 2, en: 'Safar', badgeEn: 'Safar', ur: 'صفر المظفر', badgeUr: 'صفر', ar: 'صَفَر' },
  { num: 3, en: "Rabi' al-Awwal", badgeEn: "Rabi' I", ur: 'ربیع الاول', badgeUr: 'ربیع ۱', ar: 'رَبِيع الأَوَّل' },
  { num: 4, en: "Rabi' al-Thani", badgeEn: "Rabi' II", ur: 'ربیع الثانی', badgeUr: 'ربیع ۲', ar: 'رَبِيع الثَّانِي' },
  { num: 5, en: 'Jumada al-Ula', badgeEn: 'Jum. I', ur: 'جمادی الاول', badgeUr: 'جمادی ۱', ar: 'جُمَادَى الأُولَى' },
  { num: 6, en: 'Jumada al-Thani', badgeEn: 'Jum. II', ur: 'جمادی الثانی', badgeUr: 'جمادی ۲', ar: 'جُمَادَى الآخِرَة' },
  { num: 7, en: 'Rajab', badgeEn: 'Rajab', ur: 'رجب المرجب', badgeUr: 'رجب', ar: 'رَجَب' },
  { num: 8, en: "Sha'ban", badgeEn: "Sha'ban", ur: 'شعبان المعظم', badgeUr: 'شعبان', ar: 'شَعْبَان' },
  { num: 9, en: 'Ramadan', badgeEn: 'Ramadan', ur: 'رمضان المبارک', badgeUr: 'رمضان', ar: 'رَمَضَان' },
  { num: 10, en: 'Shawwal', badgeEn: 'Shawwal', ur: 'شوال المکرم', badgeUr: 'شوال', ar: 'شَوَّال' },
  { num: 11, en: "Dhu al-Qi'dah", badgeEn: "Qi'dah", ur: 'ذوالقعدہ', badgeUr: 'ذیقعد', ar: 'ذُو القَعْدَة' },
  { num: 12, en: 'Dhu al-Hijjah', badgeEn: 'Hijjah', ur: 'ذوالحجہ', badgeUr: 'ذوالحجہ', ar: 'ذُو الحِجَّة' },
] as const;

export const GREGORIAN_MONTHS = [
  { num: 1, en: 'January', shortEn: 'Jan', ur: 'جنوری' },
  { num: 2, en: 'February', shortEn: 'Feb', ur: 'فروری' },
  { num: 3, en: 'March', shortEn: 'Mar', ur: 'مارچ' },
  { num: 4, en: 'April', shortEn: 'Apr', ur: 'اپریل' },
  { num: 5, en: 'May', shortEn: 'May', ur: 'مئی' },
  { num: 6, en: 'June', shortEn: 'Jun', ur: 'جون' },
  { num: 7, en: 'July', shortEn: 'Jul', ur: 'جولائی' },
  { num: 8, en: 'August', shortEn: 'Aug', ur: 'اگست' },
  { num: 9, en: 'September', shortEn: 'Sep', ur: 'ستمبر' },
  { num: 10, en: 'October', shortEn: 'Oct', ur: 'اکتوبر' },
  { num: 11, en: 'November', shortEn: 'Nov', ur: 'نومبر' },
  { num: 12, en: 'December', shortEn: 'Dec', ur: 'دسمبر' },
] as const;

export const WEEKDAYS = [
  { index: 0, en: 'Sunday', shortEn: 'Sun', ur: 'اتوار', shortUr: 'اتوار' },
  { index: 1, en: 'Monday', shortEn: 'Mon', ur: 'پیر', shortUr: 'پیر' },
  { index: 2, en: 'Tuesday', shortEn: 'Tue', ur: 'منگل', shortUr: 'منگل' },
  { index: 3, en: 'Wednesday', shortEn: 'Wed', ur: 'بدھ', shortUr: 'بدھ' },
  { index: 4, en: 'Thursday', shortEn: 'Thu', ur: 'جمعرات', shortUr: 'جمعرات' },
  { index: 5, en: 'Friday', shortEn: 'Fri', ur: 'جمعہ', shortUr: 'جمعہ' },
  { index: 6, en: 'Saturday', shortEn: 'Sat', ur: 'ہفتہ', shortUr: 'ہفتہ' },
] as const;

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function formatDigits(value: number | string, system: NumeralSystem): string {
  const str = String(value);
  if (system !== 'arabic') return str;
  return str.replace(/\d/g, (ch) => ARABIC_DIGITS[Number(ch)] ?? ch);
}

export function getHijriMonthName(month: number, lang: AppLanguage): string {
  const item = HIJRI_MONTHS[month - 1];
  return item ? (lang === 'ur' ? item.ur : item.en) : '';
}

export function getHijriMonthBadge(month: number, lang: AppLanguage): string {
  const item = HIJRI_MONTHS[month - 1];
  return item ? (lang === 'ur' ? item.badgeUr : item.badgeEn) : '';
}

export function getHijriMonthArabic(month: number): string {
  return HIJRI_MONTHS[month - 1]?.ar ?? '';
}

export function getGregorianMonthName(month: number, lang: AppLanguage, short = false): string {
  const item = GREGORIAN_MONTHS[month - 1];
  if (!item) return '';
  if (lang === 'ur') return item.ur;
  return short ? item.shortEn : item.en;
}

export function getWeekdayName(index: number, lang: AppLanguage, short = false): string {
  const item = WEEKDAYS[index];
  if (!item) return '';
  if (lang === 'ur') return short ? item.shortUr : item.ur;
  return short ? item.shortEn : item.en;
}

export function formatSignedDays(offset: number, lang: AppLanguage, numerals: NumeralSystem): string {
  if (offset === 0) return lang === 'ur' ? 'معیاری (0)' : 'Standard (0)';
  const abs = formatDigits(Math.abs(offset), numerals);
  if (lang === 'ur') {
    return offset > 0 ? `+${abs} دن` : `−${abs} دن`;
  }
  const unit = Math.abs(offset) === 1 ? 'day' : 'days';
  return offset > 0 ? `+${abs} ${unit}` : `−${abs} ${unit}`;
}

export const UI_STRINGS = {
  ur: {
    appName: 'ہلال کیلنڈر',
    appSubtitle: 'اسلامی ہجری تقویم',
    tabToday: 'آج',
    tabCalendar: 'کیلنڈر',
    tabEvents: 'تہوار',
    tabSettings: 'ترتیبات',
    ahSuffix: 'ھ',
    todayBadge: 'آج کی تاریخ',
    moonAdjustLabel: 'رویتِ ہلال (چاند ایڈجسٹمنٹ)',
    moonAdjustHint: 'مقامی چاند نظر آنے کے مطابق تاریخ −۲ سے +۲ دن تک بدلیں۔',
    moonStandardHint: 'ام القریٰ حساب کے مطابق معیاری تاریخ',
    moonMinusHint: 'مقامی رویت کے لیے {n} دن پیچھے (پاکستان/انڈیا میں عام)',
    moonPlusHint: 'مقامی رویت کے لیے {n} دن آگے',
    monthProgress: 'ماہِ قمری کی پیش رفت',
    dayOf: 'دن',
    ofTotal: 'از',
    nextEvent: 'اگلا اسلامی تہوار',
    upcomingEvents: 'آنے والے اہم ایام',
    seeAll: 'سب دیکھیں',
    todayIsEvent: 'آج کا دن',
    inDays: '{n} دن بعد',
    daysAgo: '{n} دن پہلے',
    tomorrow: 'کل',
    yesterday: 'گزشتہ کل',
    ayyamAlBeed: 'ایامِ بیض',
    ayyamAlBeedDesc: 'ماہِ قمری کی ۱۳، ۱۴ اور ۱۵ تاریخ — سنتِ نبویؐ کے مطابق ان تین دنوں کے روزے مستحب ہیں۔',
    jumuahBadge: 'جمعۃ المبارک',
    calendarTitle: 'ماہانہ کیلنڈر',
    modeHijri: 'ہجری',
    modeGregorian: 'انگریزی',
    jumpToday: 'آج',
    legendEvent: 'اسلامی دن',
    legendWhiteDays: 'ایامِ بیض',
    legendFriday: 'جمعہ',
    close: 'بند کریں',
    shareDate: 'تاریخ کاپی کریں',
    copied: 'کاپی ہو گیا!',
    dateDetails: 'تاریخ کی تفصیل',
    gregorianLabel: 'عیسوی تاریخ',
    hijriLabel: 'ہجری تاریخ',
    moonPhaseLabel: 'چاند کی حالت',
    noEventOnDay: 'اس دن کوئی مخصوص سالانہ اسلامی تہوار درج نہیں ہے۔',
    quickLookup: 'کسی بھی تاریخ کو ہجری میں تبدیل کریں',
    lookupPlaceholder: 'عیسوی تاریخ منتخب کریں',
    eventsTitle: 'اسلامی تہوار و اہم ایام',
    filterAll: 'سب',
    filterAhlulBayt: 'اہلِ بیتؑ',
    filterEid: 'عیدین',
    filterRamadan: 'رمضان',
    filterSacred: 'مقدس راتیں',
    filterFasting: 'روزے',
    filterHistoric: 'تاریخی',
    kindWiladat: 'ولادت',
    kindShahadat: 'شہادت',
    noEventsFound: 'اس فلٹر میں کوئی ایام موجود نہیں۔',
    settingsTitle: 'ترتیبات',
    languageSection: 'زبان (Language)',
    themeSection: 'تھیم (ظاہری رنگ)',
    themeDark: 'زمرد ڈارک',
    themeLight: 'لائٹ',
    themeSystem: 'سسٹم',
    sightingSection: 'رویتِ ہلال (چاند ایڈجسٹمنٹ)',
    sightingReset: 'ڈیفالٹ (0) پر لائیں',
    numeralsSection: 'ہندسوں کا انداز',
    numeralsLatin: 'مغربی (123)',
    numeralsArabic: 'عربی / اردو (١٢٣)',
    weekStartSection: 'ہفتے کا پہلا دن',
    weekSat: 'ہفتہ',
    weekSun: 'اتوار',
    weekMon: 'پیر',
    displaySection: 'ڈسپلے آپشنز',
    showWhiteDaysLabel: 'ایامِ بیض (۱۳، ۱۴، ۱۵) نمایاں کریں',
    showWhiteDaysDesc: 'ہر اسلامی مہینے کی تیرھویں، چودھویں اور پندرھویں تاریخ پر ہلکا نشان دکھائیں۔',
    aboutTitle: 'ہلال کیلنڈر کے بارے میں',
    aboutDesc: '۱۰۰٪ آف لائن کام کرنے والی اسلامی ہجری ایپ۔ تاریخیں ام القریٰ تقویم اور آپ کی منتخب کردہ رویتِ ہلال ایڈجسٹمنٹ کے مطابق دکھائی جاتی ہیں۔',
    engineLabel: 'کیلنڈر انجن',
    engineUmmAlQura: 'ام القریٰ (Umm al-Qura)',
    engineTabular: 'معیاری اسلامی حساب (Tabular)',
    offlineBadge: 'آف لائن تیار',
    yearLabel: 'ہجری سال',
    widgetSectionTitle: 'ہوم اسکرین ویجیٹ اور اسٹیٹس بار',
    widgetSectionDesc: 'فون کے اوپر ٹائم کے ساتھ اور ہوم اسکرین پر اسلامی تاریخ دکھائیں — ٹیپ کریں تو تفصیل کھل جائے گی۔',
    statusBarToggleLabel: 'اوپر اسٹیٹس بار میں اسلامی تاریخ دکھائیں',
    statusBarToggleDesc: 'ٹائم کے ساتھ چھوٹا ہجری دن کا آئیکن اور نوٹیفکیشن شیڈ میں مکمل تاریخ۔',
    statusBarPermissionDenied: 'براہِ کرم فون کی Settings → Apps → Hilal Calendar → Notifications میں اجازت دیں۔',
    widgetPreviewLabel: 'ہوم اسکرین ویجیٹ کا پیش نظارہ (تفصیل دیکھنے کے لیے ٹیپ کریں)',
    statusBarPreviewLabel: 'اوپر اسٹیٹس بار کا پیش نظارہ',
    addWidgetBtn: 'ہوم اسکرین پر ویجیٹ شامل کریں',
    widgetAddedToast: 'ویجیٹ شامل کرنے کی درخواست بھیج دی گئی ہے۔',
    widgetManualHint: 'ہوم اسکرین پر خالی جگہ دبائے رکھیں → Widgets → Hilal Calendar منتخب کریں۔',
    widgetCountActive: '{n} ویجیٹ ہوم اسکرین پر موجود ہے',
    todayWidgetShortcut: 'ہوم اسکرین ویجیٹ اور اوپر اسٹیٹس بار تاریخ',
    todayWidgetShortcutSub: 'ٹیپ کر کے سیٹنگز اور لائیو پیش نظارہ دیکھیں',
  },
  en: {
    appName: 'Hilal Calendar',
    appSubtitle: 'Islamic Hijri Almanac',
    tabToday: 'Today',
    tabCalendar: 'Calendar',
    tabEvents: 'Events',
    tabSettings: 'Settings',
    ahSuffix: 'AH',
    todayBadge: "Today's Date",
    moonAdjustLabel: 'Moon Sighting Adjust',
    moonAdjustHint: 'Shift Hijri dates −2 to +2 days to match your local Ruet-e-Hilal sighting.',
    moonStandardHint: 'Standard Umm al-Qura astronomical date',
    moonMinusHint: 'Shifted {n} day(s) behind (common in Pakistan/India)',
    moonPlusHint: 'Shifted {n} day(s) ahead of standard',
    monthProgress: 'Lunar Month Progress',
    dayOf: 'Day',
    ofTotal: 'of',
    nextEvent: 'Next Islamic Event',
    upcomingEvents: 'Upcoming Observances',
    seeAll: 'See all',
    todayIsEvent: 'Today',
    inDays: 'In {n} days',
    daysAgo: '{n} days ago',
    tomorrow: 'Tomorrow',
    yesterday: 'Yesterday',
    ayyamAlBeed: 'Ayyam al-Beed',
    ayyamAlBeedDesc: 'The 13th, 14th, and 15th of the lunar month — Sunnah White Days recommended for voluntary fasting.',
    jumuahBadge: 'Jumu’ah Mubarak',
    calendarTitle: 'Monthly Calendar',
    modeHijri: 'Hijri',
    modeGregorian: 'Gregorian',
    jumpToday: 'Today',
    legendEvent: 'Event',
    legendWhiteDays: 'White Days',
    legendFriday: 'Friday',
    close: 'Close',
    shareDate: 'Copy Date',
    copied: 'Copied!',
    dateDetails: 'Date Details',
    gregorianLabel: 'Gregorian Date',
    hijriLabel: 'Hijri Date',
    moonPhaseLabel: 'Lunar Phase',
    noEventOnDay: 'No major annual Islamic observance listed for this date.',
    quickLookup: 'Convert any Gregorian date',
    lookupPlaceholder: 'Pick a Gregorian date',
    eventsTitle: 'Islamic Events',
    filterAll: 'All',
    filterAhlulBayt: 'Ahl al-Bayt',
    filterEid: 'Eid',
    filterRamadan: 'Ramadan',
    filterSacred: 'Sacred Nights',
    filterFasting: 'Fasting',
    filterHistoric: 'Historic',
    kindWiladat: 'Wiladat',
    kindShahadat: 'Shahadat',
    noEventsFound: 'No events match this filter.',
    settingsTitle: 'Settings',
    languageSection: 'Language',
    themeSection: 'Appearance',
    themeDark: 'Emerald Dark',
    themeLight: 'Parchment Light',
    themeSystem: 'System',
    sightingSection: 'Moon Sighting Adjustment',
    sightingReset: 'Reset to 0',
    numeralsSection: 'Numerals Style',
    numeralsLatin: 'Western (123)',
    numeralsArabic: 'Arabic-Indic (١٢٣)',
    weekStartSection: 'Week Starts On',
    weekSat: 'Saturday',
    weekSun: 'Sunday',
    weekMon: 'Monday',
    displaySection: 'Display Options',
    showWhiteDaysLabel: 'Highlight Ayyam al-Beed (13, 14, 15)',
    showWhiteDaysDesc: 'Subtle gold ring indicator on the monthly Sunnah White Days.',
    aboutTitle: 'About Hilal Calendar',
    aboutDesc: '100% offline-ready Islamic Hijri calendar powered by the Umm al-Qura calendar with manual moon-sighting adjustment.',
    engineLabel: 'Calendar Engine',
    engineUmmAlQura: 'Umm al-Qura',
    engineTabular: 'Islamic Civil Tabular',
    offlineBadge: 'Offline Ready',
    yearLabel: 'Hijri Year',
    widgetSectionTitle: 'Home Widget & Status Bar Date',
    widgetSectionDesc: 'Display live time with Islamic date on your home screen and top status bar — tap to open details.',
    statusBarToggleLabel: 'Show Islamic date in top status bar',
    statusBarToggleDesc: 'Places today’s Hijri day numeral beside the clock with full details in the shade.',
    statusBarPermissionDenied: 'Please enable Notifications in Settings → Apps → Hilal Calendar to show the top bar date.',
    widgetPreviewLabel: 'Home Screen Widget Preview (tap to open details)',
    statusBarPreviewLabel: 'Top Status Bar Preview',
    addWidgetBtn: 'Add Widget to Home Screen',
    widgetAddedToast: 'Widget pin prompt sent to your launcher.',
    widgetManualHint: 'Long-press an empty spot on your home screen → Widgets → Hilal Calendar.',
    widgetCountActive: '{n} widget(s) active on home screen',
    todayWidgetShortcut: 'Home Screen Widget & Status Bar Date',
    todayWidgetShortcutSub: 'Live preview & one-tap setup',
  },
} as const;
