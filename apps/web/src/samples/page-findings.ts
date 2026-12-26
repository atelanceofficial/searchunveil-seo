import type { CoreMessage, FindingStatus } from '@searchunveil/core';

/**
 * What the page review says first about the sample page (samples/page.ts), for the short preview
 * on the home page. `page-findings.test.ts` runs the real review and compares.
 */
export const SAMPLE_PAGE_FINDINGS: readonly {
  readonly status: FindingStatus;
  readonly title: CoreMessage;
}[] = [
  { status: 'attention', title: { key: 'page.images.missing-alt', params: { count: 1 } } },
  { status: 'review', title: { key: 'page.description.missing' } },
  { status: 'good', title: { key: 'page.title.ok' } },
];
