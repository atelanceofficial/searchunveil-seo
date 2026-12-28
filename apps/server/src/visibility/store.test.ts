import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { hashLicenseKey, licenseKeyFrom, newLicenseKey, newSubscriberId } from './keys.ts';
import { MemoryAnswerCache } from './memory-cache.ts';
import { FileStore, MemoryStore, type Reservation, type Subscriber } from './store.ts';

const NOW = () => new Date('2026-11-27T10:00:00Z');

const subscriber = (key = newLicenseKey()): Subscriber => ({
  id: newSubscriberId(),
  keyHash: hashLicenseKey(key),
  subscription: { kind: 'plan', plan: 'starter' },
  active: true,
  createdAt: '2026-11-27T10:00:00.000Z',
});

const reservation = (changes: Partial<Reservation> = {}): Reservation => ({
  subscriberId: 'sub_a',
  periodId: '2026-11',
  limit: 100,
  questions: 40,
  day: '2026-11-27',
  calls: 40,
  globalDailyCalls: 2000,
  ...changes,
});

describe('license keys', () => {
  it('are random, kept as hashes, and read from a Bearer header', () => {
    const key = newLicenseKey();
    expect(key).toMatch(/^su_[A-Za-z0-9_-]{32}$/);
    expect(newLicenseKey()).not.toBe(key);
    expect(hashLicenseKey(key)).toMatch(/^[0-9a-f]{64}$/);
    expect(hashLicenseKey(key)).toBe(hashLicenseKey(key));
    expect(licenseKeyFrom(`Bearer ${key}`)).toBe(key);
    expect(licenseKeyFrom(`bearer ${key} `)).toBe(key);
    for (const header of [undefined, '', key, 'Bearer', 'Bearer su_short', `Basic ${key}`]) {
      expect(licenseKeyFrom(header), String(header)).toBeNull();
    }
    expect(newSubscriberId()).toMatch(/^sub_/);
  });
});

describe('MemoryStore', () => {
  it('finds subscribers by the hash of their key, and never two with one key', async () => {
    const store = new MemoryStore(NOW);
    const key = newLicenseKey();
    const one = subscriber(key);
    await store.saveSubscriber(one);
    expect(await store.subscriberByKeyHash(hashLicenseKey(key))).toEqual(one);
    expect(await store.subscriberByKeyHash(hashLicenseKey(newLicenseKey()))).toBeNull();
    await store.saveSubscriber({ ...one, active: false });
    expect(await store.subscribers()).toEqual([{ ...one, active: false }]);
    await expect(store.saveSubscriber({ ...subscriber(key) })).rejects.toThrow(
      'Another subscriber',
    );
  });

  it('sets questions aside only when the quota and the daily limits allow, all or nothing', async () => {
    const store = new MemoryStore(NOW);
    expect(await store.reserve(reservation({ dailyQuestions: 100 }))).toEqual({ ok: true });
    expect(await store.used('sub_a', '2026-11')).toBe(40);
    expect(await store.reserve(reservation({ questions: 61 }))).toEqual({
      ok: false,
      reason: 'quota',
    });
    expect(await store.reserve(reservation({ dailyQuestions: 79 }))).toEqual({
      ok: false,
      reason: 'subscriber-daily',
    });
    expect(
      await store.reserve(reservation({ subscriberId: 'sub_b', globalDailyCalls: 79 })),
    ).toEqual({
      ok: false,
      reason: 'global-daily',
    });
    expect(await store.used('sub_a', '2026-11')).toBe(40);
    expect(await store.day('2026-11-27')).toEqual({
      calls: 40,
      spend: 0,
      trial: 0,
      subscriberQuestions: 0,
    });
    expect((await store.day('2026-11-27', 'sub_a')).subscriberQuestions).toBe(40);
    expect((await store.day('2026-11-27', 'sub_b')).subscriberQuestions).toBe(0);
    // A plan with no monthly limit is held back only by its fair-use limit each day.
    const unlimited = reservation({ subscriberId: 'sub_c', limit: null, questions: 90, calls: 0 });
    expect(await store.reserve({ ...unlimited, dailyQuestions: 100 })).toEqual({ ok: true });
    expect(await store.reserve({ ...unlimited, questions: 11, dailyQuestions: 100 })).toEqual({
      ok: false,
      reason: 'subscriber-daily',
    });
  });

  it('keeps free trials within their daily budget, and gives back what they did not use', async () => {
    const store = new MemoryStore(NOW);
    const trial = (subscriberId: string) =>
      reservation({
        subscriberId,
        periodId: 'trial',
        limit: 1,
        questions: 1,
        calls: 4,
        trialDailyQuestions: 2,
      });
    expect(await store.reserve(trial('sub_a'))).toEqual({ ok: true });
    expect(await store.reserve(trial('sub_b'))).toEqual({ ok: true });
    expect(await store.reserve(trial('sub_c'))).toEqual({ ok: false, reason: 'trial-daily' });
    await store.settle(trial('sub_b'), { questions: 0, calls: 4 });
    expect(await store.reserve(trial('sub_c'))).toEqual({ ok: true });
    expect(await store.used('sub_b', 'trial')).toBe(0);
    expect((await store.day('2026-11-27')).trial).toBe(2);
  });

  it('gives back what a check did not use, and never charges more than it reserved', async () => {
    const store = new MemoryStore(NOW);
    const held = reservation({ dailyQuestions: 100 });
    await store.reserve(held);
    await store.settle(held, { questions: 30, calls: 35 });
    expect(await store.used('sub_a', '2026-11')).toBe(30);
    expect((await store.day('2026-11-27', 'sub_a')).subscriberQuestions).toBe(30);
    expect(await store.day('2026-11-27')).toEqual({
      calls: 35,
      spend: 0,
      trial: 0,
      subscriberQuestions: 0,
    });
    const second = reservation({ questions: 10, calls: 10 });
    await store.reserve(second);
    await store.settle(second, { questions: 25, calls: 12 });
    expect(await store.used('sub_a', '2026-11')).toBe(40);
    expect((await store.day('2026-11-27')).calls).toBe(47);
  });

  it('adds up what the AI services charged, and forgets old days', async () => {
    let now = new Date('2026-11-27T10:00:00Z');
    const store = new MemoryStore(() => now);
    await store.addSpend('2026-11-27', 0.0061);
    await store.addSpend('2026-11-27', 0.0039);
    await store.addSpend('2026-11-27', -1);
    expect(await store.day('2026-11-27')).toEqual({
      calls: 0,
      spend: 0.01,
      trial: 0,
      subscriberQuestions: 0,
    });
    await store.reserve(reservation({ periodId: '2026-11-27' }));
    await store.reserve(reservation({ periodId: '2026-11', questions: 5, calls: 0 }));
    now = new Date('2027-01-15T10:00:00Z');
    await store.reserve(reservation({ day: '2027-01-15', periodId: '2027-01' }));
    expect(await store.day('2026-11-27')).toEqual({
      calls: 0,
      spend: 0,
      trial: 0,
      subscriberQuestions: 0,
    });
    expect(await store.used('sub_a', '2026-11-27')).toBe(0);
    expect(await store.used('sub_a', '2026-11')).toBe(5);
  });
});

describe('FileStore', () => {
  it('keeps everything in a file, and reads what others write to it', async () => {
    const folder = await mkdtemp(join(tmpdir(), 'searchunveil-store-'));
    const path = join(folder, 'data', 'store.json');
    const store = await FileStore.open(path, NOW);
    expect(await store.subscribers()).toEqual([]);
    const one = subscriber();
    await store.saveSubscriber(one);
    await store.reserve(reservation({ subscriberId: one.id }));

    const again = await FileStore.open(path, NOW);
    expect(await again.subscribers()).toEqual([one]);
    expect(await again.used(one.id, '2026-11')).toBe(40);

    const two = subscriber();
    await again.saveSubscriber(two);
    expect((await store.subscribers()).map((s) => s.id)).toEqual([one.id, two.id]);
    expect(JSON.parse(await readFile(path, 'utf8'))).toMatchObject({
      format: 'searchunveil.visibility-store',
      version: 1,
    });
  });

  it('refuses a damaged file rather than overwrite it', async () => {
    const folder = await mkdtemp(join(tmpdir(), 'searchunveil-store-'));
    const path = join(folder, 'store.json');
    await writeFile(path, JSON.stringify({ format: 'other' }));
    await expect(FileStore.open(path)).rejects.toThrow('not a SearchUnveil visibility store');
    const bad = { format: 'searchunveil.visibility-store', version: 1, subscribers: [{ id: 'x' }] };
    await writeFile(path, JSON.stringify(bad));
    await expect(FileStore.open(path)).rejects.toThrow('Subscriber 1 in the store is damaged');
    const trial = {
      ...bad,
      subscribers: [
        { ...subscriber(), subscription: { kind: 'trial', startedAt: '2026-11-20T00:00:00Z' } },
      ],
    };
    await writeFile(path, JSON.stringify(trial));
    const store = await FileStore.open(path);
    expect((await store.subscribers())[0]?.subscription.kind).toBe('trial');
  });
});

describe('MemoryAnswerCache', () => {
  const answer = { ok: true as const, text: 'Cevap', sources: ['https://a.example/'] };

  it('keeps answers for a day, under hashed keys', async () => {
    const cache = new MemoryAnswerCache();
    const now = new Date('2026-11-27T10:00:00Z');
    await cache.set('question', answer, now);
    expect(await cache.get('question', new Date('2026-11-28T09:59:59Z'))).toEqual({
      answer,
      storedAt: '2026-11-27T10:00:00.000Z',
    });
    expect(await cache.get('question', new Date('2026-11-28T10:00:00Z'))).toBeNull();
    expect(cache.size).toBe(0);
    expect(await cache.get('other', now)).toBeNull();
  });

  it('evicts idle answers without a read and respects replacement deadlines', async () => {
    vi.useFakeTimers();
    try {
      const cache = new MemoryAnswerCache({ ttlMs: 100 });
      await cache.set('first', answer, new Date());
      await cache.set('second', answer, new Date());
      vi.advanceTimersByTime(75);
      await cache.set('second', answer, new Date());
      expect(vi.getTimerCount()).toBe(1);
      vi.advanceTimersByTime(25);
      expect(cache.size).toBe(1);
      expect(await cache.get('second', new Date())).not.toBeNull();
      vi.advanceTimersByTime(75);
      expect(cache.size).toBe(0);
      expect(vi.getTimerCount()).toBe(0);
    } finally {
      vi.useRealTimers();
    }
  });

  it('lets the oldest answers go when it is full', async () => {
    const cache = new MemoryAnswerCache({ maxEntries: 2 });
    const now = new Date('2026-11-27T10:00:00Z');
    await cache.set('a', answer, now);
    await cache.set('b', answer, now);
    await cache.set('c', answer, now);
    expect(cache.size).toBe(2);
    expect(await cache.get('a', now)).toBeNull();
    expect(await cache.get('c', now)).not.toBeNull();
  });

  it('is full by size too, so long answers can’t take all the memory', async () => {
    const long = { ...answer, text: 'x'.repeat(1000) };
    const cache = new MemoryAnswerCache({ maxChars: 2500 });
    const now = new Date('2026-11-27T10:00:00Z');
    for (const key of ['a', 'b', 'b', 'c']) await cache.set(key, long, now);
    expect(cache.size).toBe(2);
    expect(await cache.get('a', now)).toBeNull();
    expect(await cache.get('b', now)).not.toBeNull();
  });
});
