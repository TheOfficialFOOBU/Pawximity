import type { ComponentProps } from 'react';
import type Ionicons from '@expo/vector-icons/Ionicons';

export type ServiceCategory = {
  id: string;
  name: string;
  icon: ComponentProps<typeof Ionicons>['name'];
  subtitle: string;
};

export const serviceCategories = [
  { id: 'veterinary', name: 'Veterinary', icon: 'medkit-outline', subtitle: 'Clinics & checkups' },
  { id: 'grooming', name: 'Grooming', icon: 'cut-outline', subtitle: 'Coat & nail care' },
  { id: 'training', name: 'Training', icon: 'school-outline', subtitle: 'Learning & behavior' },
  { id: 'pet-sitting', name: 'Pet Sitting', icon: 'home-outline', subtitle: 'Care while you’re away' },
  { id: 'pet-boarding', name: 'Pet Boarding', icon: 'bed-outline', subtitle: 'Overnight stays' },
  { id: 'dog-walking', name: 'Dog Walking', icon: 'walk-outline', subtitle: 'Daily walks' },
  { id: 'pet-pharmacy', name: 'Pet Pharmacy', icon: 'bandage-outline', subtitle: 'Medicine & essentials' },
  { id: 'memorial-aftercare', name: 'Memorial & Aftercare', icon: 'flower-outline', subtitle: 'Thoughtful support' },
] as const satisfies readonly ServiceCategory[];
