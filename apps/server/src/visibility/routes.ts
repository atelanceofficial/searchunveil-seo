import type http from 'node:http';
import { clientAddress, type TrustedProxy } from '../client-address.ts';
import { HttpError, readJson, sameOrigin, send } from '../http.ts';
import { RateLimiter } from '../rate-limit.ts';
import { licenseKeyFrom } from './keys.ts';
import { VisibilityError, type VisibilityService } from './service.ts';

/**
 * The AI visibility endpoints. Every request needs a subscriber's license key; the skill's files
 * can be copied, so nothing is answered without one.
 *
 *   GET  /api/visibility/engines   the AI engines and models offered, and the levels they answer at
 *   GET  /api/visibility/quota     the subscriber's plan, quota and what is left
 *   POST /api/visibility/estimate  {plan, level?} -> questions the check uses, what is left, the notice
 *   POST /api/visibility/check     {plan, level?, agreedQuestions} -> the check's record
 *   POST /api/visibility/stop      {} -> stops the subscriber's running checks; each still answers
 *                                  with the record of what was asked until then
 */

export interface VisibilityRouteLimits {
  /** Requests per client address per minute, before the key is even checked. */
  readonly requestsPerMinute: number;
  /** Checks per subscriber per minute. */
  readonly checksPerMinute: number;
}

export const DEFAULT_ROUTE_LIMITS: VisibilityRouteLimits = Object.freeze({
  requestsPerMinute: 60,
  checksPerMinute: 6,
});

const MINUTE = 60_000;
/** A plan of 50 questions of 300 characters fits with room to spare. */
const MAX_BODY_BYTES = 64 * 1024;
const METHODS: Readonly<Record<string, string>> = {
  engines: 'GET',
  quota: 'GET',
  estimate: 'POST',
  check: 'POST',
  stop: 'POST',
};

export type VisibilityHandler = (
  pathname: string,
  request: http.IncomingMessage,
  response: http.ServerResponse,
) => Promise<void>;

export function visibilityRoutes(
  service: VisibilityService | null,
  options: { readonly proxy: TrustedProxy; readonly limits?: Partial<VisibilityRouteLimits> },
): VisibilityHandler {
  const limits = { ...DEFAULT_ROUTE_LIMITS, ...options.limits };
  const perClient = new RateLimiter(limits.requestsPerMinute, MINUTE);
  const perSubscriber = new RateLimiter(limits.checksPerMinute, MINUTE);

  return async (pathname, request, response) => {
    const action = pathname.slice('/api/visibility/'.length);
    const method = METHODS[action];
    if (method === undefined) throw new HttpError(404, 'not-found');
    if (request.method !== method) {
      throw new HttpError(405, 'method-not-allowed', {}, { allow: method });
    }
    if (service === null) throw new HttpError(503, 'not-configured');
    if (!sameOrigin(request)) throw new HttpError(403, 'forbidden');
    // Before the key is checked, so that keys can't be guessed quickly from one address.
    if (!perClient.take(clientAddress(request, options.proxy))) {
      throw new HttpError(429, 'rate-limited');
    }
    const subscriber = await service.authenticate(licenseKeyFrom(request.headers.authorization));
    if (subscriber === null) {
      throw new HttpError(401, 'unauthorized', {}, { 'www-authenticate': 'Bearer' });
    }

    try {
      if (action === 'engines') {
        send(response, 200, service.engines());
        return;
      }
      if (action === 'quota') {
        send(response, 200, await service.quota(subscriber));
        return;
      }
      if (!/^application\/json\b/i.test(request.headers['content-type'] ?? '')) {
        throw new HttpError(415, 'unsupported-media-type');
      }
      const body = await readJson(request, MAX_BODY_BYTES);
      if (action === 'estimate') {
        send(response, 200, await service.estimate(subscriber, body));
        return;
      }
      if (action === 'stop') {
        send(response, 200, service.stop(subscriber));
        return;
      }
      if (!perSubscriber.take(subscriber.id)) throw new HttpError(429, 'rate-limited');
      const controller = new AbortController();
      response.on('close', () => {
        if (!response.writableFinished) controller.abort();
      });
      send(response, 200, await service.check(subscriber, body, controller.signal));
    } catch (error) {
      if (error instanceof VisibilityError)
        throw new HttpError(error.status, error.code, error.body, error.headers);
      throw error;
    }
  };
}
