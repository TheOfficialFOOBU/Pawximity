import { Image, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import type { PetSpecies } from '@/features/pets/store';

export function PetPortrait({ species, size = 72 }: { species: PetSpecies; size?: number }) {
  const source = species === 'Dog'
    ? require('../../../assets/images/placeholders/dog-placeholder.jpeg')
    : species === 'Cat'
      ? require('../../../assets/images/placeholders/cat-placeholder.jpeg')
      : require('../../../assets/images/placeholders/other-pet-placeholder.jpeg');
  return (
    <View style={{ width: size, height: size, overflow: 'hidden', borderRadius: size / 2 }}>
      <Image accessible={false} importantForAccessibility="no" source={source} resizeMode="cover" style={{ width: '100%', height: '100%', transform: [{ scale: 1.24 }] }} />
    </View>
  );
}

export function OwnerPortrait({ size = 96 }: { size?: number }) {
  return <View style={{ width: size, height: size, overflow: 'hidden', borderRadius: size / 2 }}>
    <Image accessible={false} importantForAccessibility="no" source={require('../../../assets/images/placeholders/owner-placeholder.jpeg')} resizeMode="cover" style={{ width: '100%', height: '100%', transform: [{ scale: 1.24 }] }} />
  </View>;
}

export function ProviderArtwork({ color }: { color: string }) {
  return <Svg accessible={false} importantForAccessibility="no" pointerEvents="none" style={{ position: 'absolute', right: 10, top: 2, opacity: 0.14 }} width={104} height={64} viewBox="0 0 104 64">
    <Circle cx="76" cy="32" r="25" fill="none" stroke={color} strokeWidth="2" />
    <Path d="m76 12 5 20-5 20-5-20 5-20Zm0 20 16-7-16 7-16-7 16 7Z" fill={color} />
    <Circle cx="27" cy="27" r="5" fill={color} /><Circle cx="40" cy="22" r="5" fill={color} /><Circle cx="49" cy="31" r="5" fill={color} />
    <Path d="M27 39c0-6 6-9 12-9s12 3 12 9-5 10-12 10-12-4-12-10Z" fill={color} />
  </Svg>;
}
