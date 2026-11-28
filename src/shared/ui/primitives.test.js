import { expect, jest, test } from '@jest/globals';
import { StyleSheet } from 'react-native';

import { Button } from './Button.tsx';
import { FilterChip } from './FilterChip.tsx';
import { SectionHeader } from './SectionHeader.tsx';
import { touchTarget } from '../theme/tokens.ts';

jest.mock('@expo/vector-icons/Ionicons', () => 'Ionicons');

test('button and filter chip expose the minimum touch target', () => {
  const button = Button({ label: 'Continue', onPress: () => {} });
  const buttonStyle = StyleSheet.flatten(button.props.style({ pressed: false }));
  expect(buttonStyle.minHeight).toBe(touchTarget.min);

  const chip = FilterChip({ label: 'Veterinary', onPress: () => {} });
  const chipStyle = StyleSheet.flatten(chip.props.style({ pressed: false }));
  expect(chipStyle.minHeight).toBe(touchTarget.min);
});

test('section header actions meet the same touch target', () => {
  const section = SectionHeader({ title: 'Nearby', actionLabel: 'See all', onAction: () => {} });
  const action = section.props.children[1];
  expect(StyleSheet.flatten(action.props.style({ pressed: false })).minHeight).toBe(touchTarget.min);
});
