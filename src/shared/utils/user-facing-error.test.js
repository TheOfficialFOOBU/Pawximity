const { expect, test } = require('@jest/globals');
const { getUserFacingErrorMessage } = require('./user-facing-error');

test('replaces raw network errors with plain-English recovery copy', () => {
  for (const message of ['java.net.UnknownHostException: host', 'TypeError: Network request failed', 'AbortError: request aborted']) {
    expect(getUserFacingErrorMessage(message)).toBe('Unable to connect. Check your internet connection and try again.');
  }
});

test('preserves non-network errors', () => {
  expect(getUserFacingErrorMessage('Provider not found')).toBe('Provider not found');
});
