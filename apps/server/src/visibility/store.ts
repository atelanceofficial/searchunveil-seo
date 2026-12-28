import { mkdir, open, readFile, rename, rm, stat } from 'node:fs/promises';
import { dirname } from 'node:path';
import { PLAN_IDS, type Subscription } from '@searchunveil/core';
import { isEncryptedStore, type StoreCipher } from './store-cipher.ts';

/**
 * Subscribers, their usage and the daily totals: the only things the server keeps about people.
 * It never keeps their questions, sites, brands or reports. Two stores are here, in memory and in
 * a JSON file; a database can take their place behind the same interface.
 */

export interface Subscriber {
  readonly id: string;
  /** The SHA-256 hash of the subscriber's license key; the key itself is never kept. */
  readonly keyHash: string;
  readonly subscription: Subscription;
  /** `false` once the key is revoked. */
  readonly active: boolean;
  readonly createdAt: string;
  /** A note for the operator, such as where the subscription was bought. */
  readonly note?: string;
}

/** Questions and calls set aside for one check before it runs, all or nothing. */
export interface Reservation {
  readonly subscriberId: string;
  /** The quota's period, under which usage is counted: `2026-11`, `trial` or a day. */
  readonly periodId: string;
  /** Questions allowed in the period, or `null` for no limit. */
  readonly limit: number | null;
  /** Questions counted against the quota. */
  readonly questions: number;
  /** The UTC day, `2026-11-27`, for the daily limits. */
  readonly day: string;
  /** Calls to the AI services: the answers not taken from the cache. */
  readonly calls: number;
  /**
   * For a full check on a plan: the plan's fair-use limit of questions a day, for this
   * subscriber.
   */
  readonly dailyQuestions?: number;
  readonly globalDailyCalls: number;
  /**
   * For a check on the free trial: the free questions all trials together may use in a day, a
   * ceiling on what free trials can cost.
   */
  readonly trialDailyQuestions?: number;
}

export type ReserveResult =
  | { readonly ok: true }
  | {
      readonly ok: false;
      readonly reason: 'quota' | 'subscriber-daily' | 'global-daily' | 'trial-daily';
    };

export interface DayTotals {
  readonly calls: number;
  /** What the AI services reported charging, in US dollars. */
  readonly spend: number;
  /** Free-trial questions counted that day, by all trials together. */
  readonly trial: number;
  /**
   * Full-check questions the subscriber asked about counted that day, against their plan's
   * fair-use limit; 0 when none is named.
   */
  readonly subscriberQuestions: number;
}

export interface VisibilityStore {
  subscriberByKeyHash(keyHash: string): Promise<Subscriber | null>;
  subscribers(): Promise<readonly Subscriber[]>;
  saveSubscriber(subscriber: Subscriber): Promise<void>;
  used(subscriberId: string, periodId: string): Promise<number>;
  reserve(reservation: Reservation): Promise<ReserveResult>;
  /** Gives back what a check reserved and did not use; never charges more than it reserved. */
  settle(reservation: Reservation, actual: { questions: number; calls: number }): Promise<void>;
  addSpend(day: string, amount: number): Promise<void>;
  /** A day's totals, and one subscriber's full-check questions that day when one is named. */
  day(day: string, subscriberId?: string): Promise<DayTotals>;
}

export const STORE_FORMAT = 'searchunveil.visibility-store';

interface DayData {
  calls: number;
  spend: number;
  /** Free-trial questions used that day, by all trials together. */
  trial?: number;
  /** Full-check questions counted that day on a plan, by subscriber: their fair-use limit. */
  questions?: Record<string, number>;
}

interface StoreData {
  format: typeof STORE_FORMAT;
  version: 1;
  subscribers: Subscriber[];
  /** Questions counted, by subscriber, then by period. */
  usage: Record<string, Record<string, number>>;
  days: Record<string, DayData>;
}

const emptyData = (): StoreData => ({
  format: STORE_FORMAT,
  version: 1,
  subscribers: [],
  usage: {},
  days: {},
});

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

function readSubscription(value: unknown): Subscription | null {
  if (!isObject(value)) return null;
  if (value['kind'] === 'plan' && (PLAN_IDS as readonly unknown[]).includes(value['plan'])) {
    return { kind: 'plan', plan: value['plan'] as (typeof PLAN_IDS)[number] };
  }
  const startedAt = value['startedAt'];
  if (
    value['kind'] === 'trial' &&
    typeof startedAt === 'string' &&
    Number.isFinite(Date.parse(startedAt))
  ) {
    return { kind: 'trial', startedAt };
  }
  return null;
}

/** Reads a store file's data; throws with what is wrong, so a damaged file is never overwritten. */
function readData(value: unknown): StoreData {
  if (!isObject(value) || value['format'] !== STORE_FORMAT || value['version'] !== 1) {
    throw new Error('This is not a SearchUnveil visibility store (format 1).');
  }
  const subscribers = Array.isArray(value['subscribers']) ? value['subscribers'] : [];
  const read = subscribers.map((entry: unknown, index): Subscriber => {
    const subscription = isObject(entry) ? readSubscription(entry['subscription']) : null;
    if (
      !isObject(entry) ||
      subscription === null ||
      typeof entry['id'] !== 'string' ||
      typeof entry['keyHash'] !== 'string' ||
      !/^[0-9a-f]{64}$/.test(entry['keyHash']) ||
      typeof entry['active'] !== 'boolean' ||
      typeof entry['createdAt'] !== 'string'
    ) {
      throw new Error(`Subscriber ${index + 1} in the store is damaged.`);
    }
    const note = entry['note'];
    return {
      id: entry['id'],
      keyHash: entry['keyHash'],
      subscription,
      active: entry['active'],
      createdAt: entry['createdAt'],
      ...(typeof note === 'string' ? { note } : {}),
    };
  });
  const usage = isObject(value['usage']) ? value['usage'] : {};
  const days = isObject(value['days']) ? value['days'] : {};
  return {
    format: STORE_FORMAT,
    version: 1,
    subscribers: read,
    usage: usage as StoreData['usage'],
    days: days as StoreData['days'],
  };
}

/** The store in memory. Every operation runs alone, in order, so reservations can't race. */
export class MemoryStore implements VisibilityStore {
  protected data: StoreData = emptyData();
  readonly #now: () => Date;
  #queue: Promise<unknown> = Promise.resolve();

  constructor(now: () => Date = () => new Date()) {
    this.#now = now;
  }

  /** Runs `operation` after every earlier one has finished. */
  protected exclusive<T>(operation: () => Promise<T> | T): Promise<T> {
    const result = this.#queue.then(async () => {
      await this.refresh();
      return operation();
    });
    this.#queue = result.catch(() => undefined);
    return result;
  }

  /** Reads changes made outside this process; nothing to read in memory. */
  protected refresh(): Promise<void> {
    return Promise.resolve();
  }

  /** Keeps a change; nothing to keep in memory. */
  protected save(): Promise<void> {
    return Promise.resolve();
  }

  /** Forgets days and periods too old to matter: days after 35 days, periods after 13 months. */
  protected prune(): void {
    const now = this.#now().getTime();
    const oldestDay = new Date(now - 35 * 86_400_000).toISOString().slice(0, 10);
    const oldestMonth = new Date(now - 400 * 86_400_000).toISOString().slice(0, 7);
    const recent = (period: string) =>
      period.length === 10 ? period >= oldestDay : period.length !== 7 || period >= oldestMonth;
    this.data.days = Object.fromEntries(
      Object.entries(this.data.days).filter(([day]) => day >= oldestDay),
    );
    this.data.usage = Object.fromEntries(
      Object.entries(this.data.usage).map(([subscriber, periods]) => [
        subscriber,
        Object.fromEntries(Object.entries(periods).filter(([period]) => recent(period))),
      ]),
    );
  }

  subscriberByKeyHash(keyHash: string): Promise<Subscriber | null> {
    return this.exclusive(
      () => this.data.subscribers.find((subscriber) => subscriber.keyHash === keyHash) ?? null,
    );
  }

  subscribers(): Promise<readonly Subscriber[]> {
    return this.exclusive(() => [...this.data.subscribers]);
  }

  saveSubscriber(subscriber: Subscriber): Promise<void> {
    return this.exclusive(async () => {
      const others = this.data.subscribers.filter((s) => s.id !== subscriber.id);
      if (others.some((s) => s.keyHash === subscriber.keyHash)) {
        throw new Error('Another subscriber has this key.');
      }
      const index = this.data.subscribers.findIndex((s) => s.id === subscriber.id);
      if (index === -1) this.data.subscribers.push(subscriber);
      else this.data.subscribers[index] = subscriber;
      await this.save();
    });
  }

  used(subscriberId: string, periodId: string): Promise<number> {
    return this.exclusive(() => this.data.usage[subscriberId]?.[periodId] ?? 0);
  }

  reserve(reservation: Reservation): Promise<ReserveResult> {
    return this.exclusive(async (): Promise<ReserveResult> => {
      const { subscriberId, periodId } = reservation;
      const used = this.data.usage[subscriberId]?.[periodId] ?? 0;
      if (reservation.limit !== null && used + reservation.questions > reservation.limit) {
        return { ok: false, reason: 'quota' };
      }
      const day = this.data.days[reservation.day] ?? { calls: 0, spend: 0 };
      const today = day.questions?.[subscriberId] ?? 0;
      const daily = reservation.dailyQuestions;
      if (daily !== undefined && today + reservation.questions > daily) {
        return { ok: false, reason: 'subscriber-daily' };
      }
      if (day.calls + reservation.calls > reservation.globalDailyCalls) {
        return { ok: false, reason: 'global-daily' };
      }
      const trial = reservation.trialDailyQuestions;
      if (trial !== undefined && (day.trial ?? 0) + reservation.questions > trial) {
        return { ok: false, reason: 'trial-daily' };
      }
      this.data.usage[subscriberId] = {
        ...this.data.usage[subscriberId],
        [periodId]: used + reservation.questions,
      };
      this.data.days[reservation.day] = {
        ...day,
        calls: day.calls + reservation.calls,
        ...(trial === undefined ? {} : { trial: (day.trial ?? 0) + reservation.questions }),
        ...(daily === undefined
          ? {}
          : { questions: { ...day.questions, [subscriberId]: today + reservation.questions } }),
      };
      this.prune();
      await this.save();
      return { ok: true };
    });
  }

  settle(reservation: Reservation, actual: { questions: number; calls: number }): Promise<void> {
    return this.exclusive(async () => {
      const { subscriberId, periodId } = reservation;
      const charged = Math.min(Math.max(0, actual.questions), reservation.questions);
      const used = this.data.usage[subscriberId]?.[periodId] ?? 0;
      this.data.usage[subscriberId] = {
        ...this.data.usage[subscriberId],
        [periodId]: Math.max(0, used - (reservation.questions - charged)),
      };
      const day = this.data.days[reservation.day] ?? { calls: 0, spend: 0 };
      // Calls are counted as made, even beyond the reservation: they are what the services bill.
      const difference = Math.max(0, actual.calls) - reservation.calls;
      const unused = reservation.questions - charged;
      this.data.days[reservation.day] = {
        ...day,
        calls: Math.max(0, day.calls + difference),
        ...(reservation.trialDailyQuestions === undefined
          ? {}
          : { trial: Math.max(0, (day.trial ?? 0) - unused) }),
        ...(reservation.dailyQuestions === undefined
          ? {}
          : {
              questions: {
                ...day.questions,
                [subscriberId]: Math.max(0, (day.questions?.[subscriberId] ?? 0) - unused),
              },
            }),
      };
      await this.save();
    });
  }

  addSpend(dayId: string, amount: number): Promise<void> {
    return this.exclusive(async () => {
      if (!(amount > 0) || !Number.isFinite(amount)) return;
      const day = this.data.days[dayId] ?? { calls: 0, spend: 0 };
      this.data.days[dayId] = { ...day, spend: Math.round((day.spend + amount) * 1e6) / 1e6 };
      await this.save();
    });
  }

  day(dayId: string, subscriberId?: string): Promise<DayTotals> {
    return this.exclusive(() => {
      const day = this.data.days[dayId];
      return {
        calls: day?.calls ?? 0,
        spend: day?.spend ?? 0,
        trial: day?.trial ?? 0,
        subscriberQuestions: subscriberId === undefined ? 0 : (day?.questions?.[subscriberId] ?? 0),
      };
    });
  }
}

/**
 * The store in a JSON file, encrypted when it has a cipher. It is written whole, read back and
 * then renamed into place, so neither a crash nor a failed writing leaves a file that can't be
 * read. It reads the file again when someone else changed it, such as the operator adding a
 * subscriber. One server process at a time: more need a database.
 */
export class FileStore extends MemoryStore {
  readonly #path: string;
  readonly #cipher: StoreCipher | null;
  #modified = -1;

  private constructor(path: string, now: (() => Date) | undefined, cipher: StoreCipher | null) {
    super(now);
    this.#path = path;
    this.#cipher = cipher;
  }

  /**
   * Opens the store at `path`. With a cipher, a store encrypted with an earlier key is written
   * again with the current one. A readable file is then refused, not taken over: anyone able to
   * put a file there could otherwise name their own subscribers. `convertStore` encrypts it.
   */
  static async open(
    path: string,
    now?: () => Date,
    cipher: StoreCipher | null = null,
  ): Promise<FileStore> {
    const store = new FileStore(path, now, cipher);
    const key = await store.#load();
    if (cipher !== null && key !== null && key !== cipher.current) {
      await store.exclusive(() => store.save());
    }
    return store;
  }

  protected override async refresh(): Promise<void> {
    await this.#load();
  }

  /** Reads the file if it changed; returns which key encrypted it, when it read one that was. */
  async #load(): Promise<string | null> {
    const info = await stat(this.#path).catch((error: unknown) => {
      // Only a file that isn't there is an empty store. One that can't be reached is an error.
      if ((error as { code?: unknown }).code === 'ENOENT') return null;
      throw error;
    });
    if (info === null || info.mtimeMs === this.#modified) return null;
    const { data, key } = readFileText(await readFile(this.#path, 'utf8'), this.#cipher);
    this.data = data;
    this.#modified = info.mtimeMs;
    return key;
  }

  protected override async save(): Promise<void> {
    await writeStoreFile(this.#path, this.data, this.#cipher);
    this.#modified = (await stat(this.#path)).mtimeMs;
  }
}

/** Reads what a store's file holds, and which key encrypted it; `null` for a readable file. */
function readFileText(
  text: string,
  cipher: StoreCipher | null,
): { readonly data: StoreData; readonly key: string | null } {
  const file = JSON.parse(text) as unknown;
  if (!isEncryptedStore(file)) {
    const data = readData(file);
    if (cipher === null) return { data, key: null };
    throw new Error(
      'The store is not encrypted yet. Run `node apps/server/scripts/store-encryption.ts encrypt` first.',
    );
  }
  if (cipher === null) {
    throw new Error('The store is encrypted. Set VISIBILITY_STORE_KEY to read it.');
  }
  return { data: readData(JSON.parse(cipher.decrypt(file))), key: file.key };
}

async function writeStoreFile(
  path: string,
  data: StoreData,
  cipher: StoreCipher | null,
): Promise<void> {
  const text = JSON.stringify(data, null, cipher === null ? 2 : 0);
  const written = cipher === null ? text : JSON.stringify(cipher.encrypt(text));
  await mkdir(dirname(path), { recursive: true, mode: 0o700 });
  const temporary = `${path}.${String(process.pid)}.tmp`;
  try {
    const file = await open(temporary, 'w', 0o600);
    try {
      await file.writeFile(`${written}\n`);
      await file.sync();
    } finally {
      await file.close();
    }
    const again = readFileText(await readFile(temporary, 'utf8'), cipher).data;
    if (JSON.stringify(again) !== JSON.stringify(readData(JSON.parse(text)))) {
      throw new Error('The store could not be written: what was read back differs.');
    }
    await rename(temporary, path);
  } catch (error) {
    await rm(temporary, { force: true });
    throw error;
  }
}

/** How a store's file is kept now. */
export type StoreFileState =
  | { readonly kind: 'missing' }
  | { readonly kind: 'readable' }
  | { readonly kind: 'encrypted'; readonly key: string };

export async function storeFileState(path: string): Promise<StoreFileState> {
  const text = await readFile(path, 'utf8').catch((error: unknown) => {
    if ((error as { code?: unknown }).code === 'ENOENT') return null;
    throw error;
  });
  if (text === null) return { kind: 'missing' };
  const file = JSON.parse(text) as unknown;
  if (isEncryptedStore(file)) return { kind: 'encrypted', key: file.key };
  readData(file);
  return { kind: 'readable' };
}

/**
 * Turns a readable store into an encrypted one, or back (`to` is `null`), without losing
 * anything: the new file is written beside the old one, read back and compared, and only then
 * takes its place. Stop the server first, so that nothing is counted in between.
 */
export async function convertStore(
  path: string,
  from: StoreCipher | null,
  to: StoreCipher | null,
): Promise<{ readonly subscribers: number }> {
  const { data } = readFileText(await readFile(path, 'utf8'), from);
  await writeStoreFile(path, data, to);
  return { subscribers: data.subscribers.length };
}
