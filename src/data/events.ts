import { diffGregorianDays, hijriToGregorian, type GregorianDate, type HijriDate } from '../lib/hijri.ts';

export type EventCategory = 'eid' | 'ramadan' | 'sacred' | 'fasting' | 'historic';

export interface IslamicEventDef {
  id: string;
  month: number; // 1..12
  day: number; // 1..30
  category: EventCategory;
  isMajor?: boolean;
  titleEn: string;
  titleUr: string;
  titleAr: string;
  descriptionEn: string;
  descriptionUr: string;
}

export interface ResolvedIslamicEvent extends IslamicEventDef {
  hijri: HijriDate;
  gregorian: GregorianDate;
  daysFromToday: number;
}

export const ISLAMIC_EVENTS: IslamicEventDef[] = [
  {
    id: 'islamic-new-year',
    month: 1,
    day: 1,
    category: 'historic',
    isMajor: true,
    titleEn: 'Islamic New Year (Ras al-Sanah)',
    titleUr: 'یکم محرم — نیا اسلامی سال',
    titleAr: 'رأس السنة الهجرية',
    descriptionEn:
      'Beginning of the Hijri calendar year commemorating the blessed Hijrah of Prophet Muhammad (ﷺ) to Madinah.',
    descriptionUr:
      'ہجری سال کا پہلا دن جو نبی کریم ﷺ کی مکہ سے مدینہ منورہ کی مبارک ہجرت کی یاد تازہ کرتا ہے۔',
  },
  {
    id: 'tasua',
    month: 1,
    day: 9,
    category: 'fasting',
    titleEn: 'Day of Tasu’a',
    titleUr: 'تاسوعہ (۹ محرم الحرام)',
    titleAr: 'يوم تاسوعاء',
    descriptionEn: 'Recommended Sunnah fast paired with the 10th of Muharram (Ashura).',
    descriptionUr: 'یومِ عاشورہ کے ساتھ ۹ محرم کا روزہ رکھنا مستحب و مسنون ہے۔',
  },
  {
    id: 'ashura',
    month: 1,
    day: 10,
    category: 'fasting',
    isMajor: true,
    titleEn: 'Day of Ashura',
    titleUr: 'یومِ عاشورہ (۱۰ محرم)',
    titleAr: 'يوم عاشوراء',
    descriptionEn:
      'A deeply sacred day marked by fasting, reflection, and remembrance of Imam Hussain (RA) and the martyrs of Karbala.',
    descriptionUr:
      'نہایت بابرکت و عظیم دن۔ اس دن کا روزہ سنت ہے اور حضرت امام حسینؓ و شہدائے کربلا کی قربانی یاد کی جاتی ہے۔',
  },
  {
    id: 'rabi-ul-awwal-start',
    month: 3,
    day: 1,
    category: 'historic',
    titleEn: 'Start of Rabi’ al-Awwal',
    titleUr: 'آغازِ ربیع الاول',
    titleAr: 'غرة ربيع الأول',
    descriptionEn: 'Opening day of the blessed month of the Prophet’s (ﷺ) birth.',
    descriptionUr: 'حضور اکرم ﷺ کی ولادتِ باسعادت کے بابرکت مہینے کا آغاز۔',
  },
  {
    id: 'mawlid',
    month: 3,
    day: 12,
    category: 'historic',
    isMajor: true,
    titleEn: 'Eid Milad-un-Nabi / Mawlid',
    titleUr: '۱۲ ربیع الاول — میلاد النبی ﷺ',
    titleAr: 'المولد النبوي الشريف',
    descriptionEn:
      'Commemorating the birth of Prophet Muhammad (ﷺ) with Durood, Seerah gatherings, and gratitude.',
    descriptionUr:
      'رحمتِ عالم حضرت محمد ﷺ کی ولادتِ باسعادت کی مناسبت سے درود و سلام اور ذکرِ سیرت کا دن۔',
  },
  {
    id: 'isra-miraj',
    month: 7,
    day: 27,
    category: 'sacred',
    isMajor: true,
    titleEn: 'Shab-e-Miraj (Isra & Mi’raj)',
    titleUr: 'شبِ معراج (۲۷ رجب)',
    titleAr: 'الإسراء والمعراج',
    descriptionEn:
      'Night commemorating the miraculous Night Journey and Ascension when the five daily prayers were gifted.',
    descriptionUr:
      'نبی کریم ﷺ کے معجزانہ سفرِ اسراء اور معراج کی مبارک شب، جس میں پانچ وقت کی نماز فرض ہوئی۔',
  },
  {
    id: 'shab-e-barat',
    month: 8,
    day: 15,
    category: 'sacred',
    isMajor: true,
    titleEn: 'Shab-e-Barat (Mid-Sha’ban)',
    titleUr: 'شبِ برات (۱۵ شعبان)',
    titleAr: 'ليلة النصف من شعبان',
    descriptionEn:
      'The 15th night of Sha’ban devoted to seeking Allah’s forgiveness, mercy, and preparing hearts for Ramadan.',
    descriptionUr:
      'ماہِ شعبان کی ۱۵ ویں مبارک رات جو مغفرت، توبہ اور رمضان المبارک کی تیاری کی رات ہے۔',
  },
  {
    id: 'ramadan-start',
    month: 9,
    day: 1,
    category: 'ramadan',
    isMajor: true,
    titleEn: 'First of Ramadan',
    titleUr: 'یکم رمضان المبارک',
    titleAr: 'بداية شهر رمضان',
    descriptionEn:
      'Beginning of the holy month of fasting, Quran recitation, Taraweeh, charity, and spiritual renewal.',
    descriptionUr:
      'روزوں، تلاوتِ قرآن، تراویح اور رحمتوں و برکتوں کے مقدس مہینے رمضان المبارک کا پہلا دن۔',
  },
  {
    id: 'battle-of-badr',
    month: 9,
    day: 17,
    category: 'ramadan',
    titleEn: 'Day of Badr (Youm-e-Badr)',
    titleUr: 'یومِ بدر (۱۷ رمضان)',
    titleAr: 'غزوة بدر الكبرى',
    descriptionEn: 'Remembrance of the decisive Battle of Badr in the second year of Hijrah.',
    descriptionUr: '۲ ہجری میں حق و باطل کے تاریخی معرکۂ بدر کی یاد۔',
  },
  {
    id: 'fath-makkah',
    month: 9,
    day: 20,
    category: 'ramadan',
    titleEn: 'Conquest of Makkah',
    titleUr: 'فتحِ مکہ (۲۰ رمضان)',
    titleAr: 'فتح مكة',
    descriptionEn: 'Anniversary of the peaceful conquest of Makkah and general amnesty by the Prophet (ﷺ).',
    descriptionUr: '۸ ہجری میں نبی کریم ﷺ کے ذریعے پرامن فتحِ مکہ اور عام معافی کا تاریخی دن۔',
  },
  {
    id: 'laylat-ul-qadr',
    month: 9,
    day: 27,
    category: 'ramadan',
    isMajor: true,
    titleEn: 'Laylat-ul-Qadr (27th Night observed)',
    titleUr: 'شبِ قدر (۲۷ رمضان المبارک)',
    titleAr: 'ليلة القدر',
    descriptionEn:
      'Widely observed night of the last ten odd nights of Ramadan — a night better than a thousand months.',
    descriptionUr:
      'رمضان کے آخری عشرے کی طاق راتوں میں خصوصاً ۲۷ ویں شب — ہزار مہینوں سے بہتر عبادت کی رات۔',
  },
  {
    id: 'eid-ul-fitr',
    month: 10,
    day: 1,
    category: 'eid',
    isMajor: true,
    titleEn: 'Eid-ul-Fitr',
    titleUr: 'عید الفطر (یکم شوال)',
    titleAr: 'عيد الفطر المبارك',
    descriptionEn:
      'Joyous festival marking the completion of Ramadan fasting, celebrated with Eid prayer, Sadaqah al-Fitr, and family.',
    descriptionUr:
      'رمضان المبارک کے روزوں کی تکمیل پر خوشی و شکرانے کا عظیم تہوار۔ صدقۂ فطر اور نمازِ عید کا دن۔',
  },
  {
    id: 'shawwal-fasting',
    month: 10,
    day: 2,
    category: 'fasting',
    titleEn: 'Six Fasts of Shawwal begin',
    titleUr: 'شوال کے چھ نفلی روزوں کا آغاز',
    titleAr: 'صيام ست من شوال',
    descriptionEn: 'Recommended Sunnah window to observe six optional fasts during Shawwal after Eid day.',
    descriptionUr: 'عید الفطر کے بعد ماہِ شوال میں چھ نفلی روزے رکھنا مستحب و باعثِ اجر ہے۔',
  },
  {
    id: 'tarwiyah',
    month: 12,
    day: 8,
    category: 'historic',
    titleEn: 'Day of Tarwiyah',
    titleUr: 'یومِ ترویہ (۸ ذوالحجہ)',
    titleAr: 'يوم التروية',
    descriptionEn: 'First day of the Hajj pilgrimage rites as pilgrims depart for Mina.',
    descriptionUr: 'مناسکِ حج کا پہلا دن جب حجاجِ کرام منیٰ کی طرف روانہ ہوتے ہیں۔',
  },
  {
    id: 'arafah',
    month: 12,
    day: 9,
    category: 'fasting',
    isMajor: true,
    titleEn: 'Day of Arafah (Youm-e-Arafah)',
    titleUr: 'یومِ عرفہ (۹ ذوالحجہ)',
    titleAr: 'يوم عرفة',
    descriptionEn:
      'Pinnacle day of Hajj. Fasting on this day (for non-pilgrims) is a revered Sunnah full of forgiveness.',
    descriptionUr:
      'حج کا رکنِ اعظم وقوفِ عرفہ۔ غیر حاجیوں کے لیے اس دن کا روزہ بہت بڑی فضیلت کا حامل ہے۔',
  },
  {
    id: 'eid-ul-adha',
    month: 12,
    day: 10,
    category: 'eid',
    isMajor: true,
    titleEn: 'Eid-ul-Adha',
    titleUr: 'عید الاضحیٰ (۱۰ ذوالحجہ)',
    titleAr: 'عيد الأضحى المبارك',
    descriptionEn:
      'Festival of Sacrifice honoring Prophet Ibrahim’s (AS) devotion, observed with Eid prayer and Qurbani.',
    descriptionUr:
      'حضرت ابراہیمؑ کی عظیم سنتِ قربانی کی یادگار عید الاضحیٰ — نمازِ عید، تکبیرات اور قربانی کا بابرکت دن۔',
  },
];

export function getEventsForHijriDate(h: HijriDate): IslamicEventDef[] {
  return ISLAMIC_EVENTS.filter((e) => e.month === h.month && e.day === h.day);
}

export function resolveEventsForYear(
  hijriYear: number,
  offsetDays: number,
  today: GregorianDate
): ResolvedIslamicEvent[] {
  const resolved: ResolvedIslamicEvent[] = [];
  for (const def of ISLAMIC_EVENTS) {
    const gregorian = hijriToGregorian({ year: hijriYear, month: def.month, day: def.day }, offsetDays);
    if (!gregorian) continue;
    resolved.push({
      ...def,
      hijri: { year: hijriYear, month: def.month, day: def.day },
      gregorian,
      daysFromToday: diffGregorianDays(gregorian, today),
    });
  }
  return resolved.sort((a, b) => a.daysFromToday - b.daysFromToday);
}

export function getUpcomingEvents(
  currentHijriYear: number,
  offsetDays: number,
  today: GregorianDate,
  limit = 4
): ResolvedIslamicEvent[] {
  const combined = [
    ...resolveEventsForYear(currentHijriYear, offsetDays, today),
    ...resolveEventsForYear(currentHijriYear + 1, offsetDays, today),
  ];
  return combined
    .filter((e) => e.daysFromToday >= 0)
    .sort((a, b) => a.daysFromToday - b.daysFromToday)
    .slice(0, limit);
}
