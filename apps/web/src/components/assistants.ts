/** The four assistants shown with their own marks, always in this order. */
export const ASSISTANTS = [
  { key: 'openai', name: 'ChatGPT' },
  { key: 'claude', name: 'Claude' },
  { key: 'gemini', name: 'Gemini' },
  { key: 'perplexity', name: 'Perplexity' },
] as const;

export type Assistant = (typeof ASSISTANTS)[number];
export type AssistantKey = Assistant['key'];
