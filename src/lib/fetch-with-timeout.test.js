import { afterEach, expect, jest, test } from '@jest/globals';
import { fetchWithTimeout } from './fetch-with-timeout.ts';

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

test('aborts a request that exceeds the network timeout', async () => {
  jest.useFakeTimers();
  let requestSignal;
  jest.spyOn(global, 'fetch').mockImplementation((_input, init) => {
    requestSignal = init.signal;
    return new Promise(() => {});
  });

  const request = fetchWithTimeout('https://example.com');
  jest.advanceTimersByTime(15000);
  expect(requestSignal.aborted).toBe(true);
  void request;
});

test('passes an already-aborted caller signal to fetch as aborted', async () => {
  const controller = new AbortController();
  controller.abort();
  let requestSignal;
  jest.spyOn(global, 'fetch').mockImplementation((_input, init) => {
    requestSignal = init.signal;
    return Promise.resolve(new Response());
  });

  await fetchWithTimeout('https://example.com', { signal: controller.signal });
  expect(requestSignal.aborted).toBe(true);
});
