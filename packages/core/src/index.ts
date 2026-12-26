/**
 * @searchunveil/core: SearchUnveil's analysis engine.
 *
 * Everything here runs where it is called, in a browser or in Node.js, without network
 * access and without dependencies. Results are plain data: findings carry message keys and
 * typed parameters, rendered in the reader's language by a `Translator`.
 */

export { SKILL_CLIENTS, SKILL_FILES } from './agent-files.ts';

// Results and limits
export {
  DiagnosticCollector,
  diagnostic,
  failure,
  hasErrors,
  locate,
  success,
  type Diagnostic,
  type DiagnosticCode,
  type DiagnosticParams,
  type Result,
  type Severity,
  type SourceLocation,
} from './diagnostics.ts';
export { DEFAULT_LIMITS, resolveLimits, toMegabytes, type InputLimits } from './limits.ts';

// Files
export {
  blobSource,
  bytesSource,
  chunksOf,
  isWebPage,
  sourceOf,
  type ByteSource,
  type InputFile,
} from './source.ts';
export { formatCsv, type CsvCell, type CsvFormatOptions } from './csv/format.ts';
export {
  CsvReader,
  parseCsv,
  sniffDelimiter,
  type CsvDelimiter,
  type CsvOptions,
  type CsvRecord,
  type CsvTable,
} from './csv/parse.ts';
export { readCsv, type CsvStreamOptions } from './csv/stream.ts';
export {
  chooseTextDecoder,
  decodeText,
  ENCODING_SAMPLE_BYTES,
  legacyEncodingFor,
  type DecodedText,
  type LegacyEncoding,
  type TextDecoderChoice,
  type TextEncoding,
} from './text/decode.ts';
export {
  entryChunks,
  extractEntry,
  isMetadataEntry,
  isZip,
  openZip,
  readZip,
  ZipEntryError,
  type ZipArchive,
  type ZipDirectoryEntry,
  type ZipEntry,
  type ZipEntryOptions,
} from './zip/read.ts';
export { packageZip, type PackageFile } from './zip/write.ts';

// Findings
export {
  finding,
  sortFindings,
  STATUS_ORDER,
  type CoreMessage,
  type Evidence,
  type Finding,
  type FindingStatus,
  type FindingTable,
  type Reference,
} from './findings.ts';
export { REFERENCES, referenceUrl } from './references.ts';

// Search Console
export {
  analyzeSearchConsole,
  SEARCH_CONSOLE_THRESHOLDS,
  type Overview,
  type SearchConsoleReport,
  type SearchPriority,
} from './gsc/analyze.ts';
export { importSearchConsole, type SearchConsoleImportOptions } from './gsc/import.ts';
export {
  EXPORT_ROW_LIMIT,
  findTable,
  type DimensionKind,
  type ExportFilter,
  type MetricName,
  type MetricRow,
  type Metrics,
  type MetricTable,
  type PeriodLabels,
  type SearchConsoleExport,
} from './gsc/model.ts';
export type {
  ComparedMetric,
  Direction,
  MetricChange,
  PeriodComparison,
  PeriodTotals,
} from './analysis/compare.ts';
export {
  clickDrivers,
  clicksAtRate,
  type ClickDrivers,
  type MatchedDay,
} from './analysis/drivers.ts';
export type { DailyPoint } from './analysis/series.ts';

// Searches: groups, places and what is usual at a position, from a Search Console export
export { brandTerms, isBrandSearch } from './searches/brand.ts';
export { containsWords } from './searches/contains.ts';
export { fitClickCurve, type NoCurve } from './searches/curve.ts';
export { countryOf, deviceOf } from './searches/places.ts';
export { isQuestion } from './searches/questions.ts';
export { groupTopics } from './searches/topics.ts';
export {
  compareWithUsual,
  type NoComparison,
  type Standing,
  type UsualComparison,
} from './searches/usual.ts';

// Page review
export {
  displayWidth,
  FACT_HEADINGS,
  isValidLanguageTag,
  normalizeUrl,
  PAGE_THRESHOLDS,
  pageFacts,
  reviewHtml,
  reviewSnapshot,
  siteAddress,
  type PageFacts,
  type PageReport,
  type PageReviewOptions,
} from './audit/review.ts';
export { comparePageReports, type PageChanges } from './audit/revisions.ts';
export {
  extractSnapshot,
  TEXT_SAMPLE_LENGTH,
  EVIDENCE_LIMIT,
  type PageSnapshot,
  type PageContent,
} from './audit/snapshot.ts';
export { reviewHttp, robotsAddress, type HttpFacts } from './audit/http.ts';
export {
  parseRobots,
  ROBOTS_MAX_CHARS,
  robotsAllows,
  robotsRule,
  type RobotsFile,
  type RobotsGroup,
  type RobotsRule,
} from './audit/robots.ts';
export {
  pageAddress,
  reviewSite,
  sharedFolder,
  type SiteIssue,
  type SitePage,
  type SiteReport,
  type SiteReviewOptions,
  type SkippedPage,
} from './audit/site.ts';

// SearchUnveil Analyst: the built-in analysis engine
export {
  ANALYST_NAME,
  ANALYST_THRESHOLDS,
  ANALYST_VERSION,
  analyzePage,
  MAX_ACTIONS,
  renderAnalystReport,
  type AnalysisLevel,
  type AnalysisPriority,
  type AnalysisVerdict,
  type AnalystAction,
  type AnalystReport,
  type PageAnalysis,
} from './analyst/analyst.ts';
export { answerPage, QUESTION_LENGTH, type PageAnswer, type Passage } from './analyst/evidence.ts';
export { detectLanguage, type DetectedLanguage } from './analyst/language.ts';

// AI mention log
export {
  ASSISTANT_SUGGESTIONS,
  createMention,
  CSV_COLUMNS as MENTION_CSV_COLUMNS,
  FIELD_LIMITS as MENTION_FIELD_LIMITS,
  isWebAddress,
  MENTION_CERTAINTY,
  MENTION_KINDS,
  MENTION_LOG_FORMAT,
  MENTION_LOG_VERSION,
  MENTION_METHODS,
  mentionsToCsv,
  normalizeDraft,
  parseMentionLog,
  serializeMentionLog,
  summarizeMentions,
  validateMention,
  type AiMention,
  type CountedValue,
  type FieldError,
  type FieldErrorCode,
  type MentionCertainty,
  type MentionDraft,
  type MentionField,
  type MentionKind,
  type MentionMethod,
  type MentionSummary,
} from './mentions/log.ts';

// AI visibility check: is the site cited or named in AI answers?
export {
  brandMatcher,
  matchBrand,
  mentionsName,
  mentionsSite,
  onSite,
  siteKey,
  sourcePosition,
  type AnswerContent,
  type BrandMatch,
  type Presence,
} from './visibility/match.ts';
export { inspectAnswer, type AnswerInspection } from './visibility/inspect.ts';
export {
  ANSWER_FAILURES,
  callCount,
  defaultEngines,
  normalizePlan,
  requestsOf,
  validatePlan,
  VISIBILITY_LIMITS,
  type Answer,
  type AnswerEngine,
  type AnswerFailure,
  type AnswerProvider,
  type AnswerRequest,
  type Brand,
  type PlanError,
  type PlanErrorCode,
  type PlanField,
  type ProviderTerms,
  type VisibilityPlan,
} from './visibility/plan.ts';
export {
  actualCost,
  estimateCost,
  type ActualCost,
  type CostEstimate,
  type EngineEstimate,
} from './visibility/cost.ts';
export {
  DEFAULT_CONCURRENCY,
  MAX_CONCURRENCY,
  runVisibilityCheck,
  type CheckOptions,
  type CheckOutcome,
  type CheckProgress,
} from './visibility/run.ts';
export {
  ANSWER_LIMITS,
  createVisibilityRecord,
  parseVisibilityRecord,
  readAnswer,
  readEngine,
  readPlan,
  serializeVisibilityRecord,
  VISIBILITY_RECORD_FORMAT,
  VISIBILITY_RECORD_VERSION,
  type ProviderInfo,
  type RecordedAnswer,
  type RecordInput,
  type VisibilityRecord,
} from './visibility/record.ts';
export {
  cellStatus,
  describeBrand,
  OTHER_SOURCES_LISTED,
  presenceRate,
  visibilityReport,
  type CallSummary,
  type CitationGap,
  type CellStatus,
  type ReportBrand,
  type SourceCount,
  type Tally,
  type VisibilityReport,
} from './visibility/report.ts';
export { visibilityTrend, type BrandTrend, type VisibilityTrend } from './visibility/trend.ts';
export {
  pairedVisibility,
  type PairedVisibility,
  type MatchedReplies,
  type MeasuredVisibility,
} from './visibility/paired.ts';
export {
  actualCostNotice,
  AI_PRODUCTS,
  costNotice,
  engineOptions,
  trialNotice,
  unavailableNotice,
  unavailableProducts,
  type Billing,
  type EngineOption,
  type NoticeTerms,
} from './visibility/notice.ts';
export {
  DEFAULT_PRICING,
  PLAN_IDS,
  PRICING,
  PricingError,
  resolvePricing,
  type PlanId,
  type PlanTerms,
  type PricingTerms,
  type QuotaOffer,
  type TrialTerms,
} from './pricing.ts';
export {
  CHECK_LEVELS,
  dailyLimitNotice,
  dayPeriod,
  estimateQuestions,
  monthPeriod,
  quotaFor,
  quotaNotice,
  trialPeriod,
  type CheckLevel,
  type DailyLimitScope,
  type DailyQuota,
  type QuestionEstimate,
  type Quota,
  type QuotaOption,
  type QuotaPeriod,
  type Subscription,
  type TodayQuota,
} from './visibility/quota.ts';
export {
  ANSWER_CACHE_TTL_MS,
  ANSWER_CACHE_VERSION,
  answerCacheKey,
  cachingProvider,
  normalizeQuestion,
  type AnswerCache,
  type AnswerCacheKey,
  type CachedAnswer,
} from './visibility/cache.ts';

// Languages
export { en as englishCatalog, type CoreCatalog, type CoreMessageKey } from './i18n/catalogs/en.ts';
export { loadCoreCatalog } from './i18n/catalogs/load.ts';
export {
  createTranslator,
  describeMessage,
  isolate,
  MessageSyntaxError,
  parseMessage,
  type MessageShape,
  type Translator,
  type TranslatorOptions,
} from './i18n/format.ts';
export {
  DEFAULT_LOCALE,
  isLocale,
  LOCALE_INFO,
  LOCALES,
  matchLocale,
  type Locale,
  type LocaleInfo,
  type TextDirection,
} from './i18n/locales.ts';
export {
  code,
  date,
  dateRange,
  dateTime,
  decimal,
  list,
  message,
  money,
  percent,
  text,
  type Message,
  type MessageParams,
  type ParamValue,
} from './i18n/message.ts';
