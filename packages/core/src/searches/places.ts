import { LOCALES } from '../i18n/locales.ts';

/**
 * Finds the country, or the kind of device, that a name in an export stands for.
 *
 * Search Console writes both as words in the language of the account and adds no code. Browsers
 * know what every country is called in all of its languages, so this file asks them. It only
 * holds what they cannot tell: which countries there are, and names they no longer or not yet know.
 */

export type DeviceKind = 'desktop' | 'mobile' | 'tablet';

/**
 * Every country and territory: ISO 3166-1 codes of two letters, and `XK` for Kosovo, which has
 * none in that standard.
 */
const CODES: ReadonlySet<string> = new Set(
  [
    'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ',
    'BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM',
    'DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS',
    'GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN',
    'KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ',
    'MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM',
    'PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV',
    'SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI',
    'VN VU WF WS XK YE YT ZA ZM ZW',
  ]
    .join(' ')
    .split(' '),
);

/** What Unicode calls a region nobody could determine. Search Console lists those visits too. */
const UNKNOWN_REGION = 'ZZ';

/**
 * Every language Search Console can be used in, SearchUnveil's own first. A name is looked up
 * in this order. One name means two countries: "Kongo" is the smaller Congo in Polish and the
 * larger one in Norwegian, and the Polish meaning is used.
 */
// prettier-ignore
const LANGUAGES: readonly string[] = [
  ...LOCALES,
  'it', 'pt-BR', 'nl', 'pl', 'ru', 'ja', 'ko', 'pt-PT', 'es-419', 'zh-TW', 'id', 'vi', 'th', 'hi',
  'uk', 'cs', 'sk', 'hu', 'ro', 'bg', 'el', 'he', 'da', 'sv', 'no', 'fi', 'hr', 'sr', 'sl', 'lt',
  'lv', 'ca', 'fil',
];

/**
 * Names a browser may not know: those of countries that were renamed, everyday and formal ones
 * from other tools, and a few of Google's that reached browsers late.
 */
// prettier-ignore
const OTHER_NAMES: Readonly<Record<string, readonly string[]>> = {
  AE: ['UAE'],
  AU: ['Úc'],
  BY: [
    'Weißrussland', 'Beyaz Rusya', 'Wit-Rusland', 'Белоруссия', 'Vitryssland', 'Hviderusland',
    'Hviterussland', 'روسيا البيضاء',
  ],
  CD: [
    'Congo (DRC)', 'DR Congo', 'Democratic Republic of the Congo', 'Congo (RDC)',
    'Congo (República Democrática del Congo)', 'Kongo (Demokratische Republik)',
    'Demokratische Republik Kongo', 'République démocratique du Congo',
    'Kongo Demokratik Cumhuriyeti', 'Demokratik Kongo Cumhuriyeti', '刚果民主共和国',
    'جمهورية الكونغو الديمقراطية', 'Repubblica Democratica del Congo',
    'República Democrática do Congo', 'Democratische Republiek Congo', 'Kongo (DRK)', 'Конго (ДРК)',
    'Демократическая Республика Конго', 'コンゴ民主共和国', '콩고민주공화국',
  ],
  CG: [
    'Congo (Republic)', 'Republic of the Congo', 'Congo (República)', 'Kongo (Republik)',
    'Republik Kongo', 'République du Congo', 'Kongo Cumhuriyeti', '刚果共和国', 'جمهورية الكونغو',
    'Congo (Repubblica)', 'Repubblica del Congo', 'Congo (Republiek)', 'Republika Konga',
    'Республика Конго', 'コンゴ共和国', '콩고 공화국',
  ],
  CI: [
    'Ivory Coast', 'Elfenbeinküste', 'Fildişi Sahili', 'كوت ديفوار', 'Wybrzeże Kości Słoniowej',
    'Берег Слоновой Кости', '아이보리 코스트', 'Elfenbenskusten',
  ],
  CZ: [
    'Czech Republic', 'República Checa', 'Tschechische Republik', 'République tchèque',
    'Çek Cumhuriyeti', '捷克共和国', 'جمهورية التشيك', 'Repubblica Ceca', 'República Tcheca',
    'Tsjechische Republiek', 'Republika Czeska', 'Чешская Республика', 'チェコ共和国', '체코 공화국',
  ],
  GB: ['Great Britain', 'Großbritannien'],
  HM: ['Heard Island and McDonald Islands'],
  KR: ['Korea', 'Republic of Korea'],
  LA: ['Lao PDR', 'Lao People’s Democratic Republic'],
  MM: ['Burma'],
  MO: ['Macau'],
  NL: ['Holland', 'Holanda', 'Ολλανδία'],
  NR: ['Naoero'],
  RE: ['Reunió'],
  RU: ['Russian Federation'],
  SH: [
    'Saint Helena, Ascension and Tristan da Cunha', 'Saint Helena, Ascension ja Tristan da Cunha',
  ],
  SY: ['Syrian Arab Republic'],
  SZ: [
    'Swaziland', 'Suazilandia', 'Swasiland', 'Svaziland', 'سوازيلاند', 'Suazi', 'スワジランド',
    '스와질란드',
  ],
  TF: ['French Southern and Antarctic Lands'],
  TL: ['East Timor', 'Doğu Timor', 'تيمور الشرقية', '東チモール'],
  TR: ['Turkey', '튀르키예', '터키', 'テュルキエ', 'तुर्किये', 'तुर्की'],
  US: [
    'United States of America', 'USA', 'Vereinigte Staaten von Amerika', 'États-Unis d’Amérique',
    'Stati Uniti d’America', 'Estados Unidos da América', 'Verenigde Staten van Amerika',
  ],
  ZA: ['ЮАР'],
};

/**
 * Two countries that go by too many names to list. Google gives the Falkland Islands both of
 * their names in every language, browsers give them one. North Macedonia was long written
 * without "North" and with an abbreviation behind it. No other country's name has these words.
 */
// prettier-ignore
const TELLING_WORDS: WordList<string> = [
  ['FK', [
    'Falkland', 'Malvin', 'Folkland', 'Folklend', 'Фолклен', 'Фолклан', 'Фоклан', 'Φόκλαντ',
    'פוקלנד', 'فوكلاند', 'फ़ॉकलैंड', 'ฟอล์กแลนด์', '福克兰', '福克蘭', 'フォークランド', '포클랜드',
  ]],
  ['MK', [
    'Macedon', 'Mazedon', 'Makedon', 'Macédoine', 'Македон', 'Μακεδον', 'מקדוני', 'مقدوني',
    'मकदूनिया', 'มาซิโดเนีย', '马其顿', '馬其頓', 'マケドニア', '마케도니아',
  ]],
];

/**
 * The words for each device in the languages of Search Console, as the part that all their
 * forms share. Tablets come first because many languages call one a kind of computer: 平板电脑,
 * máy tính bảng, planšetinis kompiuteris.
 */
// prettier-ignore
const DEVICE_WORDS: WordList<DeviceKind> = [
  ['tablet', [
    'tablet', 'tablič', 'táblagép', 'taulet', 'surfplatt', 'nettbrett', 'planšet', 'máy tính bảng',
    'планшет', 'таблет', 'טאבלט', 'لوحي', 'टैबलेट', 'แท็บเล็ต', '平板', 'タブレット', '태블릿',
  ]],
  ['mobile', [
    'mobil', 'mobiel', 'mobiil', 'móvil', 'móvel', 'móveis', 'phone', 'telefon', 'celular',
    'seluler', 'komórk', 'puheli', 'di động', 'мобил', 'мобіл', 'κινητ', 'נייד', 'جوّال', 'मोबाइल',
    'มือถือ', 'เคลื่อนที่', '手机', '手機', '移动', '移動', '行動', 'モバイル', 'スマートフォン', '모바일', '휴대',
  ]],
  ['desktop', [
    'desktop', 'computer', 'komputer', 'kompiuter', 'computador', 'ordinateur', 'ordenador',
    'ordinador', 'escritorio', 'masaüstü', 'bilgisayar', 'počítač', 'račun', 'asztali',
    'számítógép', 'dator', 'datamaskin', 'tietokone', 'máy tính', 'PC', 'компьютер', 'комп’ютер',
    'компют', 'рачунар', 'ПК', 'υπολογιστ', 'מחשב', 'كمبيوتر', 'مكتب', 'डेस्कटॉप', 'कंप्यूटर',
    'เดสก์ท็อป', 'คอมพิวเตอร์', '桌面', '电脑', '電腦', '计算机', 'デスクトップ', 'パソコン', '데스크톱',
    '컴퓨터',
  ]],
];

type WordList<T> = readonly (readonly [meaning: T, words: readonly string[]])[];

/** Accents and Arabic vowel signs, which a name can do without. */
const ACCENTS = /[\u0300-\u036f\u064b-\u065f]/g;
const LEADING_ARTICLE =
  /^(?:the|la|le|les|el|los|las|il|gli|der|die|das|den|de|het|os|as|l)[\s\p{P}]+/u;
/** Google's products write "&" or "and", and "Turks and Caicos" with or without "the". */
const ENGLISH_LINKS = /\b(?:the|and)\b/g;
/** The Ukrainian apostrophe U+02BC is a letter to Unicode, but is typed as any other one. */
const NOT_IN_KEYS = /[^\p{L}\p{M}\p{N}]|\u02bc/gu;

/**
 * Reduces a name to its letters, so that case, accents, punctuation, spaces and a leading
 * article make no difference: "Viet Nam" is "Vietnam", "La Réunion" is "Reunion".
 *
 * `fold` would go too far here. It drops every mark, but the vowels of Hindi and Thai are
 * marks as well, and Togo and Tonga differ in nothing else in Hindi.
 */
function keyOf(name: string): string {
  return name
    .normalize('NFKD')
    .toLowerCase()
    .replace(ACCENTS, '')
    .replaceAll('ı', 'i')
    .replaceAll('ß', 'ss')
    .replace(LEADING_ARTICLE, '')
    .replace(ENGLISH_LINKS, '')
    .replace(/\bsaint\b/g, 'st')
    .replace(NOT_IN_KEYS, '');
}

/** The first meaning whose word is part of the name. */
function meaningOf<T>(key: string, list: WordList<T>): T | undefined {
  return list.find(([, words]) => words.some((word) => key.includes(word)))?.[0];
}

const withKeys = <T>(list: WordList<T>): WordList<T> =>
  list.map(([meaning, words]) => [meaning, words.map(keyOf)]);

const CODES_BY_OTHER_NAME: ReadonlyMap<string, string> = new Map(
  Object.entries(OTHER_NAMES).flatMap(([code, names]) => names.map((name) => [keyOf(name), code])),
);
const CODES_BY_WORD = withKeys(TELLING_WORDS);
const DEVICES_BY_WORD = withKeys(DEVICE_WORDS);

const codesByLanguage = new Map<string, ReadonlyMap<string, string>>();

/**
 * The codes of all countries by their name in one language. Asking for the names takes about a
 * millisecond per language, so each one waits until it is needed and is then kept.
 */
function codesIn(language: string): ReadonlyMap<string, string> {
  const known = codesByLanguage.get(language);
  if (known !== undefined) return known;

  const codes = new Map<string, string>();
  // The long form is "Hong Kong SAR China"; Search Console writes the short one, "Hong Kong".
  for (const style of ['long', 'short'] as const) {
    const names = new Intl.DisplayNames(language, { type: 'region', style, fallback: 'none' });
    for (const code of [...CODES, UNKNOWN_REGION]) {
      const name = names.of(code);
      if (name !== undefined) codes.set(keyOf(name), code);
    }
  }
  codesByLanguage.set(language, codes);
  return codes;
}

function codeOf(key: string): string | undefined {
  const code = CODES_BY_OTHER_NAME.get(key) ?? meaningOf(key, CODES_BY_WORD);
  if (code !== undefined) return code;
  for (const language of LANGUAGES) {
    const found = codesIn(language).get(key);
    if (found !== undefined) return found;
  }
  return undefined;
}

/** The code of the country named in an export in any supported interface language, or null. */
export function countryOf(name: string): string | null {
  const key = keyOf(name);
  const code = key === '' ? undefined : codeOf(key);
  return code === undefined || code === UNKNOWN_REGION ? null : code;
}

/** The kind of device named in an export in any supported interface language, or null. */
export function deviceOf(name: string): DeviceKind | null {
  return meaningOf(keyOf(name), DEVICES_BY_WORD) ?? null;
}
