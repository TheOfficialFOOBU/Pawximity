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
