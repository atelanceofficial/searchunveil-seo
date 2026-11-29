import { describe, expect, it } from 'vitest';
import { onlineReviewUrl, onlineUrl, takeLinkedAddress } from './server-api.ts';

describe('SearchUnveil online, for a copy without a server', () => {
  it('is an https:// address, and nothing else', () => {
    expect(onlineUrl('https://searchunveil.example')).toBe('https://searchunveil.example/');
    expect(onlineUrl(' https://example.org/searchunveil// ')).toBe(
      'https://example.org/searchunveil/',
    );
    expect(onlineUrl('http://searchunveil.example')).toBeNull();
    expect(onlineUrl('https://user:secret@searchunveil.example')).toBeNull();
    expect(onlineUrl('javascript:alert(1)')).toBeNull();
    expect(onlineUrl('not an address')).toBeNull();
    expect(onlineUrl('')).toBeNull();
    expect(onlineUrl(undefined)).toBeNull();
  });

  it('opens on a review of the address, which it runs at once', () => {
    expect(
      onlineReviewUrl('https://example.com/shop?a=1&b=2', 'https://searchunveil.example/'),
    ).toBe(
      'https://searchunveil.example/?address=https%3A%2F%2Fexample.com%2Fshop%3Fa%3D1%26b%3D2#/page-review',
    );
    // Without one, there is nothing to hand over to.
    expect(onlineReviewUrl('https://example.com/', null)).toBeNull();
  });

  it('is read only by the server build', () => {
    expect(takeLinkedAddress()).toBeNull();
  });
});
