export interface CityPreset {
  id: string;
  nameEn: string;
  nameUr: string;
  countryEn: string;
  countryUr: string;
  lat: number;
  lng: number;
  timezoneOffsetHours: number; // e.g., 5 for PKT, 3 for AST
}

export const CITY_PRESETS: CityPreset[] = [
  // Pakistan
  { id: 'karachi', nameEn: 'Karachi', nameUr: 'کراچی', countryEn: 'Pakistan', countryUr: 'پاکستان', lat: 24.8607, lng: 67.0011, timezoneOffsetHours: 5 },
  { id: 'lahore', nameEn: 'Lahore', nameUr: 'لاہور', countryEn: 'Pakistan', countryUr: 'پاکستان', lat: 31.5204, lng: 74.3587, timezoneOffsetHours: 5 },
  { id: 'islamabad', nameEn: 'Islamabad', nameUr: 'اسلام آباد', countryEn: 'Pakistan', countryUr: 'پاکستان', lat: 33.6844, lng: 73.0479, timezoneOffsetHours: 5 },
  { id: 'rawalpindi', nameEn: 'Rawalpindi', nameUr: 'راولپنڈی', countryEn: 'Pakistan', countryUr: 'پاکستان', lat: 33.5651, lng: 73.0169, timezoneOffsetHours: 5 },
  { id: 'faisalabad', nameEn: 'Faisalabad', nameUr: 'فیصل آباد', countryEn: 'Pakistan', countryUr: 'پاکستان', lat: 31.4504, lng: 73.1350, timezoneOffsetHours: 5 },
  { id: 'multan', nameEn: 'Multan', nameUr: 'ملتان', countryEn: 'Pakistan', countryUr: 'پاکستان', lat: 30.1575, lng: 71.5249, timezoneOffsetHours: 5 },
  { id: 'peshawar', nameEn: 'Peshawar', nameUr: 'پشاور', countryEn: 'Pakistan', countryUr: 'پاکستان', lat: 34.0151, lng: 71.5249, timezoneOffsetHours: 5 },
  { id: 'quetta', nameEn: 'Quetta', nameUr: 'کوئٹہ', countryEn: 'Pakistan', countryUr: 'پاکستان', lat: 30.1798, lng: 66.9750, timezoneOffsetHours: 5 },
  { id: 'hyderabad-pk', nameEn: 'Hyderabad', nameUr: 'حیدرآباد', countryEn: 'Pakistan', countryUr: 'پاکستان', lat: 25.3960, lng: 68.3578, timezoneOffsetHours: 5 },
  { id: 'sialkot', nameEn: 'Sialkot', nameUr: 'سیالکوٹ', countryEn: 'Pakistan', countryUr: 'پاکستان', lat: 32.4945, lng: 74.5229, timezoneOffsetHours: 5 },
  { id: 'gujranwala', nameEn: 'Gujranwala', nameUr: 'گوجرانوالہ', countryEn: 'Pakistan', countryUr: 'پاکستان', lat: 32.1877, lng: 74.1945, timezoneOffsetHours: 5 },
  { id: 'skardu', nameEn: 'Skardu', nameUr: 'سکردو', countryEn: 'Pakistan', countryUr: 'پاکستان', lat: 35.2971, lng: 75.6333, timezoneOffsetHours: 5 },
  { id: 'gilgit', nameEn: 'Gilgit', nameUr: 'گلگت', countryEn: 'Pakistan', countryUr: 'پاکستان', lat: 35.9208, lng: 74.3080, timezoneOffsetHours: 5 },
  // Sacred cities & Middle East
  { id: 'makkah', nameEn: 'Makkah', nameUr: 'مکہ مکرمہ', countryEn: 'Saudi Arabia', countryUr: 'سعودی عرب', lat: 21.4225, lng: 39.8262, timezoneOffsetHours: 3 },
  { id: 'madinah', nameEn: 'Madinah', nameUr: 'مدینہ منورہ', countryEn: 'Saudi Arabia', countryUr: 'سعودی عرب', lat: 24.4672, lng: 39.6112, timezoneOffsetHours: 3 },
  { id: 'najaf', nameEn: 'Najaf', nameUr: 'نجف اشرف', countryEn: 'Iraq', countryUr: 'عراق', lat: 31.9997, lng: 44.3148, timezoneOffsetHours: 3 },
  { id: 'karbala', nameEn: 'Karbala', nameUr: 'کربلا معلیٰ', countryEn: 'Iraq', countryUr: 'عراق', lat: 32.6160, lng: 44.0249, timezoneOffsetHours: 3 },
  { id: 'mashhad', nameEn: 'Mashhad', nameUr: 'مشہد مقدس', countryEn: 'Iran', countryUr: 'ایران', lat: 36.2880, lng: 59.6157, timezoneOffsetHours: 3.5 },
  { id: 'qom', nameEn: 'Qom', nameUr: 'قم مقدس', countryEn: 'Iran', countryUr: 'ایران', lat: 34.6416, lng: 50.8746, timezoneOffsetHours: 3.5 },
  { id: 'dubai', nameEn: 'Dubai', nameUr: 'دبئی', countryEn: 'UAE', countryUr: 'متحدہ عرب امارات', lat: 25.2048, lng: 55.2708, timezoneOffsetHours: 4 },
  { id: 'riyadh', nameEn: 'Riyadh', nameUr: 'ریاض', countryEn: 'Saudi Arabia', countryUr: 'سعودی عرب', lat: 24.7136, lng: 46.6753, timezoneOffsetHours: 3 },
  // Global diaspora
  { id: 'delhi', nameEn: 'New Delhi', nameUr: 'نئی دہلی', countryEn: 'India', countryUr: 'انڈیا', lat: 28.6139, lng: 77.2090, timezoneOffsetHours: 5.5 },
  { id: 'lucknow', nameEn: 'Lucknow', nameUr: 'لکھنؤ', countryEn: 'India', countryUr: 'انڈیا', lat: 26.8467, lng: 80.9462, timezoneOffsetHours: 5.5 },
  { id: 'mumbai', nameEn: 'Mumbai', nameUr: 'ممبئی', countryEn: 'India', countryUr: 'انڈیا', lat: 19.0760, lng: 72.8777, timezoneOffsetHours: 5.5 },
  { id: 'london', nameEn: 'London', nameUr: 'لندن', countryEn: 'UK', countryUr: 'برطانیہ', lat: 51.5072, lng: -0.1276, timezoneOffsetHours: 0 },
  { id: 'toronto', nameEn: 'Toronto', nameUr: 'ٹورنٹو', countryEn: 'Canada', countryUr: 'کینیڈا', lat: 43.6532, lng: -79.3832, timezoneOffsetHours: -5 },
  { id: 'new-york', nameEn: 'New York', nameUr: 'نیو یارک', countryEn: 'USA', countryUr: 'امریکہ', lat: 40.7128, lng: -74.0060, timezoneOffsetHours: -5 },
  { id: 'sydney', nameEn: 'Sydney', nameUr: 'سڈنی', countryEn: 'Australia', countryUr: 'آسٹریلیا', lat: -33.8688, lng: 151.2093, timezoneOffsetHours: 10 },
];

export const DEFAULT_CITY_ID = 'lahore';

export function getCityPreset(id: string): CityPreset {
  return CITY_PRESETS.find((c) => c.id === id) ?? CITY_PRESETS[1];
}
