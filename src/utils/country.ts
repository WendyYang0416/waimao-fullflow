import type { CountryCode, Locale } from '@/types';

interface CountryMeta {
  zh: string;
  en: string;
  ar: string;
  es: string;
}

/** 常用贸易伙伴国家（mock 覆盖范围，后续可替换为后端字典） */
export const COUNTRIES: Record<CountryCode, CountryMeta> = {
  FR: { zh: '法国', en: 'France', ar: 'فرنسا', es: 'Francia' },
  ES: { zh: '西班牙', en: 'Spain', ar: 'إسبانيا', es: 'España' },
  BR: { zh: '巴西', en: 'Brazil', ar: 'البرازيل', es: 'Brasil' },
  MX: { zh: '墨西哥', en: 'Mexico', ar: 'المكسيك', es: 'México' },
  US: { zh: '美国', en: 'United States', ar: 'الولايات المتحدة', es: 'Estados Unidos' },
  DE: { zh: '德国', en: 'Germany', ar: 'ألمانيا', es: 'Alemania' },
  IT: { zh: '意大利', en: 'Italy', ar: 'إيطاليا', es: 'Italia' },
  GB: { zh: '英国', en: 'United Kingdom', ar: 'المملكة المتحدة', es: 'Reino Unido' },
  PL: { zh: '波兰', en: 'Poland', ar: 'بولندا', es: 'Polonia' },
  SA: { zh: '沙特阿拉伯', en: 'Saudi Arabia', ar: 'السعودية', es: 'Arabia Saudita' },
  AE: { zh: '阿联酋', en: 'United Arab Emirates', ar: 'الإمارات', es: 'Emiratos Árabes Unidos' },
};

export const COUNTRY_CODES = Object.keys(COUNTRIES) as CountryCode[];

/** 按当前界面语言取国家名 */
export function countryName(code: CountryCode, locale: Locale): string {
  const meta = COUNTRIES[code];
  if (!meta) return code;
  if (locale === 'zh-CN') return meta.zh;
  if (locale === 'ar-SA') return meta.ar;
  if (locale === 'es-ES') return meta.es;
  return meta.en;
}
