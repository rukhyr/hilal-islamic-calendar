import { diffGregorianDays, hijriToGregorian, type GregorianDate, type HijriDate } from '../lib/hijri.ts';

export type EventCategory = 'eid' | 'ramadan' | 'sacred' | 'fasting' | 'historic' | 'ahlulbayt';
export type EventKind = 'wiladat' | 'shahadat' | 'observance';

export interface IslamicEventDef {
  id: string;
  month: number; // 1..12
  day: number; // 1..30
  category: EventCategory;
  isAhlulBayt?: boolean;
  kind?: EventKind;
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
  // -------------------- 1. Muharram --------------------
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
    isAhlulBayt: true,
    kind: 'shahadat',
    isMajor: true,
    titleEn: 'Day of Ashura — Shahadat of Imam Hussain (AS)',
    titleUr: 'یومِ عاشورہ — شہادتِ امام حسینؑ',
    titleAr: 'يوم عاشوراء — استشهاد الإمام الحسين (ع)',
    descriptionEn:
      'Sacred day remembering the martyrdom of Imam Hussain ibn Ali (AS) and the martyrs of Karbala (61 AH), also marked by fasting and reflection.',
    descriptionUr:
      'نہایت بابرکت و عظیم دن۔ ۶۱ ہجری میں حضرت امام حسینؑ اور شہدائے کربلا کی لازوال قربانی کی یادگار؛ اس دن کا روزہ بھی مسنون ہے۔',
  },
  {
    id: 'shahadat-imam-sajjad',
    month: 1,
    day: 25,
    category: 'ahlulbayt',
    isAhlulBayt: true,
    kind: 'shahadat',
    titleEn: 'Shahadat of Imam Zain al-Abidin (AS)',
    titleUr: 'شہادتِ امام زین العابدینؑ (۲۵ محرم)',
    titleAr: 'شهادة الإمام علي بن الحسين السجاد (ع)',
    descriptionEn:
      'Martyrdom anniversary of the 4th Imam, Imam Ali ibn Hussain Zayn al-Abidin (AS), author of Sahifa al-Sajjadiyya (95 AH).',
    descriptionUr:
      'چوتھے امام، حضرت امام علی ابن الحسین زین العابدینؑ (مصنفِ صحیفہ سجادیہ) کا یومِ شہادت (۹۵ ہجری)۔',
  },

  // -------------------- 2. Safar --------------------
  {
    id: 'wiladat-imam-kazim',
    month: 2,
    day: 7,
    category: 'ahlulbayt',
    isAhlulBayt: true,
    kind: 'wiladat',
    titleEn: 'Wiladat of Imam Musa al-Kazim (AS)',
    titleUr: 'ولادتِ امام موسیٰ کاظمؑ (۷ صفر)',
    titleAr: 'ولادة الإمام موسى الكاظم (ع)',
    descriptionEn:
      'Birth anniversary of the 7th Imam, Imam Musa ibn Ja’far al-Kazim (AS) (128 AH). Note: 7 Safar is also observed in one narration for Shahadat of Imam Hasan (AS).',
    descriptionUr:
      'ساتویں امام، حضرت امام موسیٰ کاظمؑ کا یومِ ولادت (۱۲۸ ہجری)۔ ایک روایت میں اس دن حضرت امام حسنؑ کی شہادت بھی منائی جاتی ہے۔',
  },
  {
    id: 'shahadat-imam-ridha',
    month: 2,
    day: 17,
    category: 'ahlulbayt',
    isAhlulBayt: true,
    kind: 'shahadat',
    titleEn: 'Shahadat of Imam Ali al-Ridha (AS)',
    titleUr: 'شہادتِ امام علی رضاؑ (۱۷ صفر)',
    titleAr: 'شهادة الإمام علي الرضا (ع)',
    descriptionEn:
      'Martyrdom anniversary of the 8th Imam, Imam Ali ibn Musa al-Ridha (AS) (203 AH; also commemorated on the last day of Safar in some regions).',
    descriptionUr:
      'آٹھویں امام، حضرت امام علی رضاؑ کا یومِ شہادت (۲۰۳ ہجری؛ بعض روایات میں آخرِ صفر بھی منایا جاتا ہے)۔',
  },
  {
    id: 'arbaeen',
    month: 2,
    day: 20,
    category: 'ahlulbayt',
    isAhlulBayt: true,
    kind: 'observance',
    isMajor: true,
    titleEn: 'Arbaeen / Chehlum of Imam Hussain (AS)',
    titleUr: 'اربعین / چہلمِ امام حسینؑ (۲۰ صفر)',
    titleAr: 'أربعين الإمام الحسين (ع)',
    descriptionEn:
      'Marks 40 days after the martyrdom of Imam Hussain (AS) and the martyrs of Karbala.',
    descriptionUr:
      'شہادتِ حضرت امام حسینؑ اور شہدائے کربلا کے چالیس دن مکمل ہونے کی مناسبت سے یومِ چہلم (اربعین)۔',
  },
  {
    id: 'shahadat-imam-hasan',
    month: 2,
    day: 28,
    category: 'ahlulbayt',
    isAhlulBayt: true,
    kind: 'shahadat',
    isMajor: true,
    titleEn: 'Shahadat of Imam Hasan al-Mujtaba (AS)',
    titleUr: 'شہادتِ امام حسن مجتبیٰؑ (۲۸ صفر)',
    titleAr: 'شهادة الإمام الحسن المجتبى (ع)',
    descriptionEn:
      'Commemoration of the 2nd Imam, Imam Hasan ibn Ali (AS) (50 AH; 7 Safar is also observed in another narration).',
    descriptionUr:
      'دوسرے امام، حضرت امام حسن مجتبیٰؑ کا یومِ شہادت (۵۰ ہجری؛ ایک روایت میں ۷ صفر بھی بیان کی جاتی ہے)۔',
  },

  // -------------------- 3. Rabi' al-Awwal --------------------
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
    id: 'shahadat-imam-askari',
    month: 3,
    day: 8,
    category: 'ahlulbayt',
    isAhlulBayt: true,
    kind: 'shahadat',
    titleEn: 'Shahadat of Imam Hasan al-Askari (AS)',
    titleUr: 'شہادتِ امام حسن عسکریؑ (۸ ربیع الاول)',
    titleAr: 'شهادة الإمام الحسن العسكري (ع)',
    descriptionEn: 'Martyrdom anniversary of the 11th Imam, Imam Hasan al-Askari (AS) (260 AH).',
    descriptionUr: 'گیارہویں امام، حضرت امام حسن عسکریؑ کا یومِ شہادت (۲۶۰ ہجری)۔',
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
    id: 'wiladat-imam-sadiq',
    month: 3,
    day: 17,
    category: 'ahlulbayt',
    isAhlulBayt: true,
    kind: 'wiladat',
    isMajor: true,
    titleEn: 'Wiladat of Imam Ja’far al-Sadiq (AS)',
    titleUr: 'ولادتِ امام جعفر صادقؑ (۱۷ ربیع الاول)',
    titleAr: 'ولادة الإمام جعفر الصادق (ع)',
    descriptionEn:
      'Birth anniversary of the 6th Imam, Imam Ja’far al-Sadiq (AS) (83 AH). Also observed as Mawlid of the Prophet (ﷺ) in some traditions.',
    descriptionUr:
      'چھٹے امام، حضرت امام جعفر صادقؑ کا یومِ ولادت (۸۳ ہجری)۔ بعض روایات میں اس دن ولادتِ نبوی ﷺ بھی منائی جاتی ہے۔',
  },

  // -------------------- 4. Rabi' al-Thani --------------------
  {
    id: 'wiladat-imam-askari',
    month: 4,
    day: 10,
    category: 'ahlulbayt',
    isAhlulBayt: true,
    kind: 'wiladat',
    titleEn: 'Wiladat of Imam Hasan al-Askari (AS)',
    titleUr: 'ولادتِ امام حسن عسکریؑ (۱۰ ربیع الثانی)',
    titleAr: 'ولادة الإمام الحسن العسكري (ع)',
    descriptionEn: 'Birth anniversary of the 11th Imam, Imam Hasan al-Askari (AS) (232 AH).',
    descriptionUr: 'گیارہویں امام، حضرت امام حسن عسکریؑ کا یومِ ولادت (۲۳۲ ہجری)۔',
  },

  // -------------------- 5. Jumada al-Ula --------------------
  {
    id: 'wiladat-hazrat-zainab',
    month: 5,
    day: 5,
    category: 'ahlulbayt',
    isAhlulBayt: true,
    kind: 'wiladat',
    titleEn: 'Wiladat of Bibi Zainab bint Ali (SA)',
    titleUr: 'ولادتِ حضرت بی بی زینبؑ (۵ جمادی الاول)',
    titleAr: 'ولادة السيدة زينب بنت علي (ع)',
    descriptionEn:
      'Birth anniversary of Hazrat Zainab (SA), daughter of Imam Ali (AS) and Hazrat Fatima Zahra (SA).',
    descriptionUr:
      'دخترِ علیؓ و فاطمہؑ، حضرت بی بی زینبؑ کا یومِ ولادت۔',
  },
  {
    id: 'wiladat-imam-sajjad',
    month: 5,
    day: 15,
    category: 'ahlulbayt',
    isAhlulBayt: true,
    kind: 'wiladat',
    titleEn: 'Wiladat of Imam Zain al-Abidin (AS)',
    titleUr: 'ولادتِ امام زین العابدینؑ (۱۵ جمادی الاول)',
    titleAr: 'ولادة الإمام زين العابدين (ع)',
    descriptionEn:
      'Birth anniversary of the 4th Imam, Imam Ali ibn Hussain Zayn al-Abidin (AS) (38 AH; 5 Sha’ban is also narrated).',
    descriptionUr:
      'چوتھے امام، حضرت امام زین العابدینؑ کا یومِ ولادت (۳۸ ہجری؛ ایک روایت میں ۵ شعبان بھی بیان کی جاتی ہے)۔',
  },

  // -------------------- 6. Jumada al-Thani --------------------
  {
    id: 'shahadat-fatima-zahra',
    month: 6,
    day: 3,
    category: 'ahlulbayt',
    isAhlulBayt: true,
    kind: 'shahadat',
    isMajor: true,
    titleEn: 'Shahadat of Hazrat Fatima Zahra (SA)',
    titleUr: 'شہادتِ حضرت فاطمہ زہراؑ (۳ جمادی الثانی)',
    titleAr: 'شهادة السيدة فاطمة الزهراء (ع)',
    descriptionEn:
      'Widely commemorated demise/martyrdom anniversary of Sayyidah Fatima al-Zahra (SA) (11 AH; 13 Jumada al-Ula is also observed).',
    descriptionUr:
      'سیدۃ النساء العالمین حضرت فاطمہ زہراؑ کا یومِ وفات و شہادت (۱۱ ہجری؛ ۱۳ جمادی الاول کی روایت بھی منائی جاتی ہے)۔',
  },
  {
    id: 'wiladat-fatima-zahra',
    month: 6,
    day: 20,
    category: 'ahlulbayt',
    isAhlulBayt: true,
    kind: 'wiladat',
    isMajor: true,
    titleEn: 'Wiladat of Hazrat Fatima Zahra (SA)',
    titleUr: 'ولادتِ حضرت فاطمہ زہراؑ (۲۰ جمادی الثانی)',
    titleAr: 'ولادة السيدة فاطمة الزهراء (ع)',
    descriptionEn:
      'Joyous birth anniversary of Hazrat Fatima al-Zahra (SA), beloved daughter of Prophet Muhammad (ﷺ).',
    descriptionUr:
      'لختِ جگرِ رسول ﷺ، حضرت سیدہ فاطمہ زہراؑ کا مبارک یومِ ولادت۔',
  },

  // -------------------- 7. Rajab --------------------
  {
    id: 'wiladat-imam-baqir',
    month: 7,
    day: 1,
    category: 'ahlulbayt',
    isAhlulBayt: true,
    kind: 'wiladat',
    titleEn: 'Wiladat of Imam Muhammad al-Baqir (AS)',
    titleUr: 'ولادتِ امام محمد باقرؑ (یکم رجب)',
    titleAr: 'ولادة الإمام محمد الباقر (ع)',
    descriptionEn: 'Birth anniversary of the 5th Imam, Imam Muhammad ibn Ali al-Baqir (AS) (57 AH).',
    descriptionUr: 'پانچویں امام، حضرت امام محمد باقرؑ کا یومِ ولادت (۵۷ ہجری)۔',
  },
  {
    id: 'shahadat-imam-hadi',
    month: 7,
    day: 3,
    category: 'ahlulbayt',
    isAhlulBayt: true,
    kind: 'shahadat',
    titleEn: 'Shahadat of Imam Ali al-Hadi (AS)',
    titleUr: 'شہادتِ امام علی نقی / الہادیؑ (۳ رجب)',
    titleAr: 'شهادة الإمام علي الهادي (ع)',
    descriptionEn: 'Martyrdom anniversary of the 10th Imam, Imam Ali al-Hadi / al-Naqi (AS) (254 AH).',
    descriptionUr: 'دسویں امام، حضرت امام علی نقی / الہادیؑ کا یومِ شہادت (۲۵۴ ہجری)۔',
  },
  {
    id: 'wiladat-imam-taqi',
    month: 7,
    day: 10,
    category: 'ahlulbayt',
    isAhlulBayt: true,
    kind: 'wiladat',
    titleEn: 'Wiladat of Imam Muhammad al-Taqi / al-Jawad (AS)',
    titleUr: 'ولادتِ امام محمد تقی / الجوادؑ (۱۰ رجب)',
    titleAr: 'ولادة الإمام محمد الجواد (ع)',
    descriptionEn: 'Birth anniversary of the 9th Imam, Imam Muhammad al-Taqi / al-Jawad (AS) (195 AH).',
    descriptionUr: 'نویں امام، حضرت امام محمد تقی / الجوادؑ کا یومِ ولادت (۱۹۵ ہجری)۔',
  },
  {
    id: 'wiladat-hazrat-ali',
    month: 7,
    day: 13,
    category: 'ahlulbayt',
    isAhlulBayt: true,
    kind: 'wiladat',
    isMajor: true,
    titleEn: 'Wiladat of Hazrat Ali ibn Abi Talib (AS)',
    titleUr: 'ولادتِ حضرت علیؑ (۱۳ رجب)',
    titleAr: 'ولادة الإمام علي بن أبي طالب (ع)',
    descriptionEn:
      'Blessed birth anniversary of Amir al-Mu’minin, Hazrat Ali ibn Abi Talib (AS), born inside the Holy Kaaba.',
    descriptionUr:
      'امیر المومنین حضرت علی بن ابی طالبؑ کا مبارک یومِ ولادت، آپؑ کی ولادتِ باسعادت کعبۃ اللہ کے اندر ہوئی۔',
  },
  {
    id: 'shahadat-imam-kazim',
    month: 7,
    day: 25,
    category: 'ahlulbayt',
    isAhlulBayt: true,
    kind: 'shahadat',
    titleEn: 'Shahadat of Imam Musa al-Kazim (AS)',
    titleUr: 'شہادتِ امام موسیٰ کاظمؑ (۲۵ رجب)',
    titleAr: 'شهادة الإمام موسى الكاظم (ع)',
    descriptionEn: 'Martyrdom anniversary of the 7th Imam, Imam Musa al-Kazim (AS) (183 AH).',
    descriptionUr: 'ساتویں امام، حضرت امام موسیٰ کاظمؑ کا یومِ شہادت (۱۸۳ ہجری)۔',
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

  // -------------------- 8. Sha'ban --------------------
  {
    id: 'wiladat-imam-hussain',
    month: 8,
    day: 3,
    category: 'ahlulbayt',
    isAhlulBayt: true,
    kind: 'wiladat',
    isMajor: true,
    titleEn: 'Wiladat of Imam Hussain (AS)',
    titleUr: 'ولادتِ امام حسینؑ (۳ شعبان)',
    titleAr: 'ولادة الإمام الحسين (ع)',
    descriptionEn:
      'Joyous birth anniversary of the 3rd Imam, Imam Hussain ibn Ali (AS), Sayyid al-Shuhada (4 AH).',
    descriptionUr:
      'تیسرے امام، سید الشہداء حضرت امام حسینؑ کا مبارک یومِ ولادت (۴ ہجری)۔',
  },
  {
    id: 'wiladat-hazrat-abbas',
    month: 8,
    day: 4,
    category: 'ahlulbayt',
    isAhlulBayt: true,
    kind: 'wiladat',
    titleEn: 'Wiladat of Hazrat Abbas ibn Ali (AS)',
    titleUr: 'ولادتِ حضرت عباس علمدارؑ (۴ شعبان)',
    titleAr: 'ولادة العباس بن علي (ع)',
    descriptionEn:
      'Birth anniversary of Hazrat Abbas ibn Ali (AS), remembered for loyalty, courage, and sacrifice at Karbala (26 AH).',
    descriptionUr:
      'شجاعت و وفا کے علمبردار حضرت عباس ابن علیؑ (قمر بنی ہاشم) کا یومِ ولادت (۲۶ ہجری)۔',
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
    id: 'wiladat-imam-mahdi',
    month: 8,
    day: 15,
    category: 'ahlulbayt',
    isAhlulBayt: true,
    kind: 'wiladat',
    isMajor: true,
    titleEn: 'Wiladat of Imam Muhammad al-Mahdi (AS)',
    titleUr: 'ولادتِ امام مہدیؑ (۱۵ شعبان)',
    titleAr: 'ولادة الإمام محمد المهدي (ع)',
    descriptionEn:
      'Birth anniversary of the 12th Imam, Imam Muhammad al-Mahdi (AS) (255/256 AH).',
    descriptionUr:
      'بارہویں امام، حضرت امام محمد المہدیؑ (صاحب العصر والزمان) کا مبارک یومِ ولادت۔',
  },

  // -------------------- 9. Ramadan --------------------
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
    id: 'wiladat-imam-hasan',
    month: 9,
    day: 15,
    category: 'ahlulbayt',
    isAhlulBayt: true,
    kind: 'wiladat',
    isMajor: true,
    titleEn: 'Wiladat of Imam Hasan al-Mujtaba (AS)',
    titleUr: 'ولادتِ امام حسن مجتبیٰؑ (۱۵ رمضان)',
    titleAr: 'ولادة الإمام الحسن المجتبى (ع)',
    descriptionEn:
      'Blessed birth anniversary of the 2nd Imam, Imam Hasan ibn Ali (AS), eldest grandson of the Prophet (ﷺ) (3 AH).',
    descriptionUr:
      'دوسرے امام، نواسۂ رسول ﷺ حضرت امام حسن مجتبیٰؑ کا مبارک یومِ ولادت (۳ ہجری)۔',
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
    id: 'zarbat-hazrat-ali',
    month: 9,
    day: 19,
    category: 'ahlulbayt',
    isAhlulBayt: true,
    kind: 'shahadat',
    titleEn: 'Zarbat of Hazrat Ali (AS) (19 Ramadan)',
    titleUr: 'ضربتِ حضرت علیؑ (۱۹ رمضان)',
    titleAr: 'جرح الإمام علي بن أبي طالب (ع)',
    descriptionEn:
      'Day Hazrat Ali ibn Abi Talib (AS) was struck during Fajr prayer in the Great Mosque of Kufa (40 AH).',
    descriptionUr:
      '۴۰ ہجری میں مسجدِ کوفہ میں نمازِ فجر کے دوران حضرت علیؑ پر حملے (ضربت) کا یومِ غم۔',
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
    id: 'shahadat-hazrat-ali',
    month: 9,
    day: 21,
    category: 'ahlulbayt',
    isAhlulBayt: true,
    kind: 'shahadat',
    isMajor: true,
    titleEn: 'Shahadat of Hazrat Ali ibn Abi Talib (AS)',
    titleUr: 'شہادتِ حضرت علیؑ (۲۱ رمضان)',
    titleAr: 'شهادة الإمام علي بن أبي طالب (ع)',
    descriptionEn:
      'Martyrdom anniversary of Amir al-Mu’minin, Hazrat Ali ibn Abi Talib (AS) (40 AH).',
    descriptionUr:
      'امیر المومنین حضرت علی بن ابی طالبؑ کا یومِ شہادت (۴۰ ہجری)۔',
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

  // -------------------- 10. Shawwal --------------------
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
    id: 'shahadat-imam-sadiq',
    month: 10,
    day: 25,
    category: 'ahlulbayt',
    isAhlulBayt: true,
    kind: 'shahadat',
    titleEn: 'Shahadat of Imam Ja’far al-Sadiq (AS)',
    titleUr: 'شہادتِ امام جعفر صادقؑ (۲۵ شوال)',
    titleAr: 'شهادة الإمام جعفر الصادق (ع)',
    descriptionEn: 'Martyrdom anniversary of the 6th Imam, Imam Ja’far al-Sadiq (AS) (148 AH).',
    descriptionUr: 'چھٹے امام، حضرت امام جعفر صادقؑ کا یومِ شہادت (۱۴۸ ہجری)۔',
  },

  // -------------------- 11. Dhu al-Qi'dah --------------------
  {
    id: 'wiladat-imam-ridha',
    month: 11,
    day: 11,
    category: 'ahlulbayt',
    isAhlulBayt: true,
    kind: 'wiladat',
    titleEn: 'Wiladat of Imam Ali al-Ridha (AS)',
    titleUr: 'ولادتِ امام علی رضاؑ (۱۱ ذوالقعدہ)',
    titleAr: 'ولادة الإمام علي الرضا (ع)',
    descriptionEn: 'Birth anniversary of the 8th Imam, Imam Ali ibn Musa al-Ridha (AS) (148 AH).',
    descriptionUr: 'آٹھویں امام، حضرت امام علی رضاؑ کا یومِ ولادت (۱۴۸ ہجری)۔',
  },
  {
    id: 'shahadat-imam-taqi',
    month: 11,
    day: 29,
    category: 'ahlulbayt',
    isAhlulBayt: true,
    kind: 'shahadat',
    titleEn: 'Shahadat of Imam Muhammad al-Taqi / al-Jawad (AS)',
    titleUr: 'شہادتِ امام محمد تقی / الجوادؑ (۲۹ ذوالقعدہ)',
    titleAr: 'شهادة الإمام محمد الجواد (ع)',
    descriptionEn: 'Martyrdom anniversary of the 9th Imam, Imam Muhammad al-Taqi / al-Jawad (AS) (220 AH).',
    descriptionUr: 'نویں امام، حضرت امام محمد تقی / الجوادؑ کا یومِ شہادت (۲۲۰ ہجری)۔',
  },

  // -------------------- 12. Dhu al-Hijjah --------------------
  {
    id: 'shahadat-imam-baqir',
    month: 12,
    day: 7,
    category: 'ahlulbayt',
    isAhlulBayt: true,
    kind: 'shahadat',
    titleEn: 'Shahadat of Imam Muhammad al-Baqir (AS)',
    titleUr: 'شہادتِ امام محمد باقرؑ (۷ ذوالحجہ)',
    titleAr: 'شهادة الإمام محمد الباقر (ع)',
    descriptionEn: 'Martyrdom anniversary of the 5th Imam, Imam Muhammad al-Baqir (AS) (114 AH).',
    descriptionUr: 'پانچویں امام، حضرت امام محمد باقرؑ کا یومِ شہادت (۱۱۴ ہجری)۔',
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
  {
    id: 'wiladat-imam-hadi',
    month: 12,
    day: 15,
    category: 'ahlulbayt',
    isAhlulBayt: true,
    kind: 'wiladat',
    titleEn: 'Wiladat of Imam Ali al-Hadi (AS)',
    titleUr: 'ولادتِ امام علی نقی / الہادیؑ (۱۵ ذوالحجہ)',
    titleAr: 'ولادة الإمام علي الهادي (ع)',
    descriptionEn:
      'Birth anniversary of the 10th Imam, Imam Ali al-Hadi / al-Naqi (AS) (214 AH; 5 Rajab is also narrated).',
    descriptionUr:
      'دسویں امام، حضرت امام علی نقی / الہادیؑ کا یومِ ولادت (۲۱۴ ہجری؛ ایک روایت میں ۵ رجب بھی آتی ہے)۔',
  },
  {
    id: 'eid-e-ghadeer',
    month: 12,
    day: 18,
    category: 'ahlulbayt',
    isAhlulBayt: true,
    kind: 'observance',
    isMajor: true,
    titleEn: 'Eid-e-Ghadeer',
    titleUr: 'عیدِ غدیر (۱۸ ذوالحجہ)',
    titleAr: 'عيد الغدير',
    descriptionEn:
      'Commemorating the historic sermon of Prophet Muhammad (ﷺ) at Ghadir Khumm (10 AH).',
    descriptionUr:
      '۱۰ ہجری میں غدیرِ خم کے تاریخی خطبۂ نبوی ﷺ کی یادگار۔',
  },
  {
    id: 'eid-e-mubahila',
    month: 12,
    day: 24,
    category: 'ahlulbayt',
    isAhlulBayt: true,
    kind: 'observance',
    titleEn: 'Day of Mubahila (Eid-e-Mubahila)',
    titleUr: 'یومِ مباہلہ (۲۴ ذوالحجہ)',
    titleAr: 'يوم المباهلة',
    descriptionEn:
      'Commemorating the event of Mubahila honoring the Prophet (ﷺ) and the Panjatan Pak / Ahl al-Bayt (AS) (9 AH).',
    descriptionUr:
      '۹ ہجری میں پنجتن پاک / اہلِ بیتِ اطہارؑ کی عظمت کے اظہار والے تاریخی واقعۂ مباہلہ کی یادگار۔',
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
