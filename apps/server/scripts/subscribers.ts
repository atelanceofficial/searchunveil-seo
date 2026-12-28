/**
 * Manages subscribers and their license keys in the server's store. A new key is shown once and
 * never kept: only its hash is stored. Until payments are wired in, the operator gives keys out.
 *
 * Usage (the store is VISIBILITY_STORE_FILE, or data/visibility-store.json, encrypted with
 * VISIBILITY_STORE_KEY as the server's is):
 *   node apps/server/scripts/subscribers.ts create --plan starter|pro|agency [--note "text"]
 *   node apps/server/scripts/subscribers.ts create --trial [--note "text"]
 *   node apps/server/scripts/subscribers.ts list
 *   node apps/server/scripts/subscribers.ts plan <id> starter|pro|agency
 *   node apps/server/scripts/subscribers.ts revoke <id>
 *   node apps/server/scripts/subscribers.ts restore <id>
 *   node apps/server/scripts/subscribers.ts day [YYYY-MM-DD]   calls and spend for a day
 */
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { PLAN_IDS, type PlanId, type Subscription } from '@searchunveil/core';
import { hashLicenseKey, newLicenseKey, newSubscriberId } from '../src/visibility/keys.ts';
import { NO_STORE_KEY, storeCipherFrom } from '../src/visibility/store-cipher.ts';
import { FileStore, type Subscriber } from '../src/visibility/store.ts';

const { values, positionals } = parseArgs({
  options: {
    plan: { type: 'string' },
    trial: { type: 'boolean', default: false },
    note: { type: 'string' },
    file: { type: 'string' },
  },
  allowPositionals: true,
});

const path = resolve(
  values.file ?? process.env['VISIBILITY_STORE_FILE'] ?? 'data/visibility-store.json',
);
const cipher = storeCipherFrom(process.env);
if (cipher === undefined) throw new Error(NO_STORE_KEY);
const store = await FileStore.open(path, undefined, cipher);
const [command, id, argument] = positionals;
const out = (text: string) => process.stdout.write(`${text}\n`);

function plan(value: string | undefined): PlanId {
  if (!(PLAN_IDS as readonly (string | undefined)[]).includes(value)) {
    throw new Error(`Give a plan: ${PLAN_IDS.join(', ')}.`);
  }
  return value as PlanId;
}

async function find(subscriberId: string | undefined): Promise<Subscriber> {
  const found = (await store.subscribers()).find((subscriber) => subscriber.id === subscriberId);
  if (found === undefined) throw new Error(`No subscriber ${String(subscriberId)}.`);
  return found;
}

const describe = (subscriber: Subscriber) =>
  [
    subscriber.id,
    subscriber.subscription.kind === 'plan'
      ? subscriber.subscription.plan
      : `trial since ${subscriber.subscription.startedAt}`,
    subscriber.active ? 'active' : 'revoked',
    subscriber.createdAt,
    subscriber.note ?? '',
  ].join('\t');

try {
  switch (command ?? '') {
    case 'create': {
      const subscription: Subscription = values.trial
        ? { kind: 'trial', startedAt: new Date().toISOString() }
        : { kind: 'plan', plan: plan(values.plan) };
      const key = newLicenseKey();
      const subscriber: Subscriber = {
        id: newSubscriberId(),
        keyHash: hashLicenseKey(key),
        subscription,
        active: true,
        createdAt: new Date().toISOString(),
        ...(values.note === undefined ? {} : { note: values.note }),
      };
      await store.saveSubscriber(subscriber);
      out(describe(subscriber));
      out(`License key, shown only now: ${key}`);
      break;
    }
    case 'list':
      for (const subscriber of await store.subscribers()) out(describe(subscriber));
      break;
    case 'plan':
      await store.saveSubscriber({
        ...(await find(id)),
        subscription: { kind: 'plan', plan: plan(argument) },
      });
      out(describe(await find(id)));
      break;
    case 'revoke':
    case 'restore':
      await store.saveSubscriber({ ...(await find(id)), active: command === 'restore' });
      out(describe(await find(id)));
      break;
    case 'day': {
      const day = id ?? new Date().toISOString().slice(0, 10);
      const totals = await store.day(day);
      out(
        `${day}\t${String(totals.calls)} calls\t${String(totals.trial)} free-trial questions\t$${totals.spend.toFixed(4)} reported spend`,
      );
      break;
    }
    default:
      throw new Error('Commands: create, list, plan, revoke, restore, day.');
  }
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
}
