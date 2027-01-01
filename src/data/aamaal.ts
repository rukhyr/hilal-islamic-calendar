import type { HijriDate } from '../lib/hijri.ts';

export interface AamaalItem {
  id: string;
  arabic?: string;
  titleUr: string;
  titleEn: string;
  bodyUr: string;
  bodyEn: string;
}

const JUMUAH_AAMAAL: AamaalItem = {
  id: 'jumuah-aamaal',
  arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَآلِ مُحَمَّدٍ',
  titleUr: 'جمعۃ المبارک کے اعمال',
  titleEn: 'Friday (Jumu’ah) Recommended Acts',
  bodyUr: 'کثرت سے درود شریف پڑھیں، سورۃ الکہف کی تلاوت کریں، غسل و خوشبو کا اہتمام کریں اور قبولیتِ دعا کی گھڑی میں سب کے لیے دعا کریں۔',
  bodyEn: 'Send abundant Salawat/Durood, recite Surah al-Kahf, perform Ghusl, wear clean attire/fragrance, and make heartfelt dua.',
};

const AYYAM_AL_BEED_AAMAAL: AamaalItem = {
  id: 'ayyam-al-beed-aamaal',
  arabic: 'نَوَيْتُ أَنْ أَصُومَ غَدًا لِلّٰهِ تَعَالٰى',
  titleUr: 'ایامِ بیض کا روزہ و تسبیح',
  titleEn: 'Ayyam al-Beed Fast & Reflection',
  bodyUr: '۱۳، ۱۴ اور ۱۵ تاریخ کے نفلی روزے رکھنا، استغفار کرنا اور صدقہ دینا بہت بابرکت اعمال ہیں۔',
  bodyEn: 'Voluntary fasting on the 13th, 14th, and 15th of the lunar month, paired with Istighfar and charity, carries immense reward.',
};

const BY_DATE: Record<string, AamaalItem> = {
  '1-10': {
    id: 'ashura-aamaal',
    arabic: 'السَّلَامُ عَلَيْكَ يَا أَبَا عَبْدِ اللَّهِ',
    titleUr: 'یومِ عاشورہ کے اعمال',
    titleEn: 'Ashura Acts & Remembrance',
    bodyUr: 'زیارتِ عاشورہ یا سلامِ شہدائے کربلا، ۱۰ محرم کا مسنون روزہ/افطار، سورۃ الاخلاص کی کثرت، صدقہ اور دعاِ استغفار کریں۔',
    bodyEn: 'Recite Ziyarat Ashura / salutations upon the martyrs of Karbala, observe the day with reflection, charity, Istighfar, and Quran.',
  },
  '2-20': {
    id: 'arbaeen-aamaal',
    arabic: 'السَّلَامُ عَلَى الْحُسَيْنِ وَعَلَى أَصْحَابِ الْحُسَيْنِ',
    titleUr: 'اربعین / چہلم کے اعمال',
    titleEn: 'Arbaeen Remembrance',
    bodyUr: 'زیارتِ اربعین کی تلاوت کریں، شہدائے کربلا کے لیے ایصالِ ثواب اور صبر و استقامت کی دعا مانگیں۔',
    bodyEn: 'Recite Ziyarat Arbaeen, offer charity and Quranic recitation in honor of the martyrs of Karbala, and pray for steadfastness.',
  },
  '7-13': {
    id: 'rajab-13-aamaal',
    arabic: 'يَا عَلِيُّ يَا عَظِيمُ',
    titleUr: 'اعمالِ ۱۳ رجب (ولادتِ حضرت علیؑ)',
    titleEn: '13 Rajab — Wiladat Hazrat Ali (AS)',
    bodyUr: 'ایامِ بیض کے آغاز پر روزہ رکھیں، درود شریف اور شکرانے کے نوافل ادا کریں، اور علم و شجاعت کی توفیق مانگیں۔',
    bodyEn: 'Observe the Ayyam al-Beed fast, offer gratitude prayers with Salawat, and pray for wisdom, integrity, and courage.',
  },
  '7-27': {
    id: 'miraj-aamaal',
    arabic: 'سُبْحَانَ الَّذِي أَسْرَىٰ بِعَبْدِهِ لَيْلًا',
    titleUr: 'اعمالِ شبِ معراج',
    titleEn: 'Shab-e-Miraj Devotions',
    bodyUr: 'نوافلِ شکر، درود و سلام، پنجگانہ نمازوں کی پابندی کا عہد اور کثرت سے دعا و استغفار کریں۔',
    bodyEn: 'Offer voluntary prayers, send Salawat, renew commitment to the five daily prayers, and seek Allah’s forgiveness.',
  },
  '8-3': {
    id: 'shaban-3-aamaal',
    arabic: 'اللَّهُمَّ صَلِّ عَلَى الْحُسَيْنِ بْنِ عَلِيٍّ',
    titleUr: '۳ شعبان — ولادتِ امام حسینؑ',
    titleEn: '3 Sha’ban — Wiladat Imam Hussain (AS)',
    bodyUr: 'شکرانے کے نوافل، درودِ محمد و آلِ محمدؐ اور حضرت امام حسینؑ کے یومِ ولادت کی دعا و نیاز پیش کریں۔',
    bodyEn: 'Send blessings upon the Prophet (ﷺ) and Ahl al-Bayt (AS), give charity, and offer prayers of gratitude.',
  },
  '8-15': {
    id: 'shaban-15-aamaal',
    arabic: 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ',
    titleUr: 'اعمالِ شبِ برات و نیمہ شعبان',
    titleEn: 'Mid-Sha’ban & Imam Mahdi (AS) Night',
    bodyUr: 'تلاوتِ قرآن، نوافل، توبہ و استغفار، والدین و مرحومین کے لیے دعا، اور روزہ رکھنے کی نیت کریں۔',
    bodyEn: 'Devote the night to Quran, voluntary prayers, sincere repentance, prayers for loved ones and the Ummah, and charity.',
  },
  '9-1': {
    id: 'ramadan-1-aamaal',
    arabic: 'رَبَّنَا تَقَبَّلْ مِنَّا إِنَّكَ أَنْتَ السَّمِيعُ الْعَلِيمُ',
    titleUr: 'استقبالِ رمضان کے اعمال',
    titleEn: 'Welcome to Ramadan',
    bodyUr: 'خالص نیت کے ساتھ روزے و تلاوتِ قرآن کا آغاز کریں، روزانہ صدقہ اور دعاِ مغفرت کا معمول بنائیں۔',
    bodyEn: 'Begin the month with sincere intention, daily Quran recitation, Taraweeh/night prayers, charity, and guarding the tongue.',
  },
  '9-19': {
    id: 'ramadan-19-aamaal',
    arabic: 'إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ',
    titleUr: '۱۹ رمضان (ضربتِ حضرت علیؑ)',
    titleEn: '19 Ramadan Night & Day Acts',
    bodyUr: 'پہلی طاق رات میں استغفار، نوافل، تلاوتِ قرآن اور حضرت علیؑ کے لیے ایصالِ ثواب و دعا کریں۔',
    bodyEn: 'Seek forgiveness, recite Quran and duas through the blessed odd night, and remember Hazrat Ali (AS).',
  },
  '9-21': {
    id: 'ramadan-21-aamaal',
    arabic: 'أَشْهَدُ أَنَّ عَلِيًّا وَلِيُّ اللَّهِ',
    titleUr: '۲۱ رمضان (شہادتِ حضرت علیؑ)',
    titleEn: '21 Ramadan Commemoration',
    bodyUr: 'قرآن کریم کی تلاوت، دعائے جوشن کبیر / دعاِ مغفرت، صدقہ اور عاجزی کے ساتھ دعا کریں۔',
    bodyEn: 'Spend the night and day in Quran recitation, humility, charity, and remembrance of Imam Ali (AS).',
  },
  '9-27': {
    id: 'qadr-27-aamaal',
    arabic: 'اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي',
    titleUr: 'دعائے شبِ قدر',
    titleEn: 'Laylat-ul-Qadr Supplication',
    bodyUr: 'کثرت سے “اللّٰہم انک عفو تحب العفو فاعف عنی” پڑھیں، نوافل، تلاوت اور دل کی گہرائی سے توبہ کریں۔',
    bodyEn: 'Repeat the Prophetic dua asking for Allah’s pardon, pray Qiyam, recite Quran, and seek mercy for the whole Ummah.',
  },
  '10-1': {
    id: 'eid-fitr-aamaal',
    arabic: 'اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ لَا إِلَهَ إِلَّا اللَّهُ',
    titleUr: 'عید الفطر کے آداب',
    titleEn: 'Eid-ul-Fitr Sunnah Acts',
    bodyUr: 'نمازِ عید سے پہلے صدقۂ فطر ادا کریں، غسل و بہترین لباس پہنیں، تکبیراتِ تشریق پڑھیں اور رشتہ داروں سے صلہ رحمی کریں۔',
    bodyEn: 'Give Sadaqah al-Fitr before Eid prayer, perform Ghusl, recite Takbeer, eat something sweet before leaving, and visit family.',
  },
  '12-9': {
    id: 'arafah-aamaal',
    arabic: 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ',
    titleUr: 'اعمالِ یومِ عرفہ',
    titleEn: 'Day of Arafah Devotions',
    bodyUr: 'غیر حاجیوں کے لیے روزہ، دعائے عرفہ، تکبیراتِ تشریق، کثرت سے ذکر و استغفار اور عصر کے بعد خصوصی دعا کریں۔',
    bodyEn: 'Fast (for non-pilgrims), recite Dua Arafah / Tahleel and Takbeer, seek forgiveness, and make heartfelt dua before Maghrib.',
  },
  '12-10': {
    id: 'eid-adha-aamaal',
    arabic: 'اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ لَا إِلَهَ إِلَّا اللَّهُ وَاللَّهُ أَكْبَرُ',
    titleUr: 'عید الاضحیٰ و قربانی کے آداب',
    titleEn: 'Eid-ul-Adha Sunnah Acts',
    bodyUr: 'نمازِ عید تک تکبیرات پڑھیں، قربانی کریں اور مستحقین کو گوشت میں حصہ دینا نہ بھولیں۔',
    bodyEn: 'Recite Takbeer al-Tashreeq, offer Eid prayer, perform Qurbani, and share generously with neighbors and those in need.',
  },
  '12-18': {
    id: 'ghadeer-aamaal',
    arabic: 'الْحَمْدُ لِلَّهِ الَّذِي جَعَلَنَا مِنَ الْمُتَمَسِّكِينَ',
    titleUr: 'اعمالِ عیدِ غدیر',
    titleEn: 'Eid-e-Ghadeer Acts',
    bodyUr: 'غسل، شکرانے کے نوافل، مومنین سے مصافحہ و مبارکباد اور صدقہ و خوشی کا اظہار کریں۔',
    bodyEn: 'Perform Ghusl, offer gratitude prayers, exchange greetings, give charity, and spend time in unity with family.',
  },
};

export function getAamaalForDate(hijri: HijriDate, weekday: number): AamaalItem[] {
  const out: AamaalItem[] = [];
  const key = `${hijri.month}-${hijri.day}`;
  if (BY_DATE[key]) out.push(BY_DATE[key]);
  if (hijri.day === 13 || hijri.day === 14 || hijri.day === 15) {
    out.push(AYYAM_AL_BEED_AAMAAL);
  }
  if (weekday === 5) {
    out.push(JUMUAH_AAMAAL);
  }
  return out;
}
