import type { MessageKey } from '../lib/i18n.tsx';

/**
 * The questions the overview answers, in order. The page shows them, and its structured data
 * (FAQPage) repeats exactly the same words, so what search engines and AI assistants read is what
 * people see.
 */
export const FAQ: readonly (readonly [question: MessageKey, answer: MessageKey])[] = [
  ['ui.faq.q1', 'ui.faq.a1'],
  ['ui.faq.q2', 'ui.faq.a2'],
  ['ui.faq.q3', 'ui.faq.a3'],
  ['ui.faq.q4', 'ui.faq.a4'],
  ['ui.faq.q5', 'ui.faq.a5'],
  ['ui.faq.q6', 'ui.faq.a6'],
  ['ui.faq.q7', 'ui.faq.a7'],
  ['ui.faq.q8', 'ui.faq.a8'],
  ['ui.faq.q9', 'ui.faq.a9'],
];
