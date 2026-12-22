import { afterEach, expect, it, vi } from 'vitest';
import { clearStored } from './storage.ts';

afterEach(() => {
  vi.unstubAllGlobals();
});

function provide(failure?: 'no-op' | 'exception') {
  const data = new Map(
    ['locale', 'mentions', 'visibility-key', 'visibility-records', 'theme'].map((key) => [
      'searchunveil:v1:' + key,
      'saved',
    ]),
  );
  data.set('another-app', 'keep');
  vi.stubGlobal('window', {
    localStorage: {
      removeItem(key: string) {
        if (key.endsWith(':mentions') && failure) {
          if (failure === 'exception') throw new Error('Blocked');
          return;
        }
        data.delete(key);
      },
      getItem: (key: string) => data.get(key) ?? null,
    },
  });
  return data;
}

it('verifies removal of current keys and the former theme without touching other data', () => {
  const values = provide();
  expect(clearStored()).toBe(true);
  expect([...values]).toEqual([['another-app', 'keep']]);
});

it.each(['no-op', 'exception'] as const)(
  'continues deletion after a %s and reports incomplete removal',
  (failure) => {
    const values = provide(failure);
    expect(clearStored()).toBe(false);
    expect([...values.keys()]).toEqual(['searchunveil:v1:mentions', 'another-app']);
  },
);

it('cannot claim success if storage access is blocked', () => {
  vi.stubGlobal('window', {
    get localStorage() {
      throw new Error('Blocked');
    },
  });
  expect(clearStored()).toBe(false);
});
