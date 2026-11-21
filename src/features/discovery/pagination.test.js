import { expect, test } from '@jest/globals';
import { appendUniqueById, hasMorePages } from './pagination.ts';

test('starts with the first page and determines whether another page may exist', () => {
  const firstPage = [{ id: 'one' }, { id: 'two' }];
  expect(appendUniqueById([], firstPage)).toEqual(firstPage);
  expect(hasMorePages(20, 20)).toBe(true);
});

test('appends page two without duplicate providers', () => {
  expect(appendUniqueById([{ id: 'one' }, { id: 'two' }], [{ id: 'two' }, { id: 'three' }]))
    .toEqual([{ id: 'one' }, { id: 'two' }, { id: 'three' }]);
});

test('stops requesting pages when fewer than a full page returns', () => {
  expect(hasMorePages(19, 20)).toBe(false);
  expect(hasMorePages(0, 20)).toBe(false);
});
