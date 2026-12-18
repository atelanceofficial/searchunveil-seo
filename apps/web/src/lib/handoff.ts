/**
 * Files passed from one tool to another, such as a site's ZIP chosen in the Search Console
 * tool that the page review should check instead. They stay in this tab's memory only, and
 * the receiving tool takes them exactly once.
 */
let pending: readonly File[] | null = null;

export function handOff(files: readonly File[]): void {
  pending = files;
}

export function takeHandOff(): readonly File[] | null {
  const files = pending;
  pending = null;
  return files;
}

// A topic from a visibility report or Search Console query is never put into a URL.
// The user still chooses the page and starts the review.
let pendingPage: string | null = null;
export function openPage(url: string): void {
  pendingPage = url;
  window.location.hash = '#page-review';
}
export function takePage(): string | null {
  const page = pendingPage;
  pendingPage = null;
  return page;
}

let pendingQuestion: string | null = null;
export function openQuestion(question: string): void {
  pendingQuestion = question;
  window.location.hash = '#page-review';
}
export function takeQuestion(): string | null {
  const question = pendingQuestion;
  pendingQuestion = null;
  return question;
}
