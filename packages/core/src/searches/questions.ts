import { fold } from '../text/fold.ts';

/**
 * Recognizes searches phrased as a question: people who ask want an answer on the page, and
 * assistants quote such answers. Works from short lists of question words, so it can miss a
 * question, and a film title such as "what women want" counts as one.
 */

const words = (list: string) => new Set(list.split(' '));

/** Words that open a question in English, Turkish, German, Spanish, French or Arabic. */
const OPENERS = words(
  [
    'how what whats why when where who whom whose which',
    'nasil neden nicin niye nerede nereden nereye hangi kac kimler',
    'wie was warum wieso weshalb wann wo wohin woher wer wen wem welche welcher welches welchen',
    'que como cuando donde cual cuales quien quienes cuanto cuanta cuantos cuantas porque',
    'comment pourquoi quand ou quel quelle quels quelles qui quoi combien',
    'كيف ماذا متى اين لماذا هل كم ما',
  ].join(' '),
);

/** These open a question only if more follows: "can opener" and "is" are none. */
const HELPERS = words('kann ist sind darf soll muss');
const ENGLISH_HELPERS = words('can could do does did is are was were should would has have am');

/**
 * Letters of Turkish that English doesn't use. The job search "iş ilanları ankara" and the poet
 * "Can Yücel" would otherwise open with an English helper.
 */
const TURKISH = /[çğıöşü]/iu;

/** Turkish words that make a search a question wherever they stand. */
const ANYWHERE = words('nasil nedir nedirler nicin niye nerede nereden nereye kimdir hangi kac');

/** Words that follow `ne` (what) in Turkish and `est` or `por` in the openers of other languages. */
const PAIRS = [
  /(^| )ne (zaman|kadar|demek|yapilir|ise|icin|iyi)\b/,
  /^(est ce|qu est|por que|a que|de que|en que|was ist|من هو|من هي|من هم)( |$)/,
  // `اي` (which) also begins the Arabic names of the iPhone and its relatives.
  /^اي (?!فون|باد|بود|ماك|او )/,
];

/** Chinese has no spaces, and question words can stand anywhere. */
const CHINESE =
  /什么|甚么|怎么|怎样|如何|为何|哪|吗|多少|多久|多大|多长|谁|是否|几个|几天|几点|几岁|能不能|是不是|好不好/;

/** Whether a search is phrased as a question in one of the supported languages. */
export function isQuestion(search: string): boolean {
  if (/[?？؟]/.test(search) || CHINESE.test(search)) return true;
  // The Turkish question particle is a word of its own. `mi` also means "my" in Spanish and names
  // a phone, so it only counts at the end, where the particle stands.
  if (
    /(^|\s)(mı|mu|mü)(\s|$)|\s(mi|mı|mu|mü)(dir|dır|dur|dür)?$/u.test(search.trim().toLowerCase())
  ) {
    return true;
  }
  const text = fold(search);
  const all = text.split(' ');
  const [first = ''] = all;
  return (
    (OPENERS.has(first) && all.length > 1) ||
    (all.length > 2 &&
      (HELPERS.has(first) || (ENGLISH_HELPERS.has(first) && !TURKISH.test(search)))) ||
    all.some((word) => ANYWHERE.has(word)) ||
    PAIRS.some((pair) => pair.test(text))
  );
}
