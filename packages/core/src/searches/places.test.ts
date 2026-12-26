import { describe, expect, it } from 'vitest';
import { LOCALES } from '../i18n/locales.ts';
import { deviceOf, countryOf } from './places.ts';

/** ISO 3166-1 codes of all countries and territories where people live. */
const CODES = (
  'AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT ' +
  'BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ' +
  'ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GT GU GW GY HK HN HR HT HU ' +
  'ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS ' +
  'LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG ' +
  'NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD ' +
  'SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TG TH TJ TK TL TM TN TO TR TT TV TW TZ ' +
  'UA UG US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW'
).split(' ');

const nameIn = (locale: string, code: string) =>
  new Intl.DisplayNames([locale], { type: 'region' }).of(code) ?? '';

describe('countryOf', () => {
  it.each(LOCALES)('knows every country by its name in %s', (locale) => {
    const missing = CODES.filter((code) => countryOf(nameIn(locale, code)) !== code);
    expect(missing).toEqual([]);
  });

  it.each([
    ['Turkey', 'TR'],
    ['Türkiye', 'TR'],
    ['Türkei', 'TR'],
    ['TÜRKİYE', 'TR'],
    ['United States', 'US'],
    ['United States of America', 'US'],
    ['Amerika Birleşik Devletleri', 'US'],
    ['Czech Republic', 'CZ'],
    ['Czechia', 'CZ'],
    ['Swaziland', 'SZ'],
    ['Macedonia', 'MK'],
    ['North Macedonia', 'MK'],
    ['Ivory Coast', 'CI'],
    ["Côte d'Ivoire", 'CI'],
    ['Cape Verde', 'CV'],
    ['Burma', 'MM'],
    ['Hong Kong', 'HK'],
    ['Macau', 'MO'],
    ['Palestine', 'PS'],
    ['South Korea', 'KR'],
    ['Viet Nam', 'VN'],
    ['Russia', 'RU'],
    ['The Netherlands', 'NL'],
    ['  france ', 'FR'],
  ])('recognizes %j', (name, code) => {
    expect(countryOf(name)).toBe(code);
  });

  it.each(['', 'Unknown region', 'Unknown Region', 'Bilinmeyen bölge', 'Atlantis', 'Mobile', 'ZZ'])(
    'finds no country in %j',
    (name) => {
      expect(countryOf(name)).toBeNull();
    },
  );
});

describe('deviceOf', () => {
  it.each([
    ['Desktop', 'desktop'],
    ['Mobile', 'mobile'],
    ['Tablet', 'tablet'],
    ['DESKTOP', 'desktop'],
    ['Masaüstü', 'desktop'],
    ['Mobil', 'mobile'],
    ['Computer', 'desktop'],
  ])('recognizes %j', (name, kind) => {
    expect(deviceOf(name)).toBe(kind);
  });

  it.each(['', 'France', 'Television'])('finds no device in %j', (name) => {
    expect(deviceOf(name)).toBeNull();
  });
});
