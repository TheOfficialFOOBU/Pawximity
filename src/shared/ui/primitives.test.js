import { expect, jest, test } from '@jest/globals';
import { StyleSheet } from 'react-native';

import { Button } from './Button.tsx';
import { FilterChip } from './FilterChip.tsx';
import { IconButton } from './IconButton.tsx';
import { SectionHeader } from './SectionHeader.tsx';
import { colors, status, touchTarget } from '../theme/tokens.ts';

jest.mock('@expo/vector-icons/Ionicons', () => 'Ionicons');
jest.mock('../theme/ThemeProvider.tsx', () => ({
  useAppTheme: () => ({ colors: {
    primary: '#0D3B36', primarySoft: '#E6F0ED', background: '#F7F6F2', surface: '#FFFFFF',
    border: '#D8D7D1', lagoon800: '#0D3B36', textPrimary: '#0D3B36', textSecondary: '#3E514C', textTertiary: '#3E514C',
  } }),
}));

test('button and filter chip expose the minimum touch target', () => {
  const button = Button({ label: 'Continue', onPress: () => {} });
  const buttonStyle = StyleSheet.flatten(button.props.style({ pressed: false }));
  expect(buttonStyle.minHeight).toBe(touchTarget.min);

  const chip = FilterChip({ label: 'Veterinary', onPress: () => {} });
  const chipStyle = StyleSheet.flatten(chip.props.style({ pressed: false }));
  expect(chipStyle.minHeight).toBe(touchTarget.min);
});

test('selected controls use Tidepool action and selection tokens', () => {
  const button = Button({ label: 'Continue', onPress: () => {} });
  const buttonStyle = StyleSheet.flatten(button.props.style({ pressed: false }));
  expect(buttonStyle.backgroundColor).toBe(colors.primary);

  const chip = FilterChip({ label: 'Veterinary', selected: true, onPress: () => {} });
  const chipStyle = StyleSheet.flatten(chip.props.style({ pressed: false }));
  expect(chipStyle.backgroundColor).toBe(status.primary.background);
  expect(chipStyle.borderWidth).toBe(1);
});

test('section header actions meet the same touch target', () => {
  const section = SectionHeader({ title: 'Nearby', actionLabel: 'See all', onAction: () => {} });
  const action = section.props.children[1];
  expect(StyleSheet.flatten(action.props.style({ pressed: false })).minHeight).toBe(touchTarget.min);
});

test('icon controls use the shared 48-unit target on both platforms', () => {
  const button = IconButton({ icon: 'close', accessibilityLabel: 'Close', onPress: () => {} });
  const style = StyleSheet.flatten(button.props.style({ pressed: false }));
  expect(style.width).toBe(touchTarget.min);
  expect(style.height).toBe(touchTarget.min);
});

test('placeholder JPEGs resolve through the Jest asset mock', () => {
  expect([
    require('../../../assets/images/placeholders/dog-placeholder.jpeg'),
    require('../../../assets/images/placeholders/cat-placeholder.jpeg'),
    require('../../../assets/images/placeholders/other-pet-placeholder.jpeg'),
    require('../../../assets/images/placeholders/owner-placeholder.jpeg'),
  ]).toEqual(Array(4).fill('test-file-stub'));
});
