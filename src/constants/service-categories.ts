import type { ComponentProps } from 'react';
import type Ionicons from '@expo/vector-icons/Ionicons';

export type ServiceCategory = {
  id: string;
  name: string;
  icon: ComponentProps<typeof Ionicons>['name'];
  subtitle: string;
  providerCategoryIds: readonly string[];
};

export const serviceCategories = [
  { id: 'veterinary', name: 'Veterinary', icon: 'medkit-outline', subtitle: 'Clinics & checkups', providerCategoryIds: ['veterinary'] },
  { id: 'grooming', name: 'Grooming', icon: 'cut-outline', subtitle: 'Coat & nail care', providerCategoryIds: ['grooming'] },
  { id: 'pet-pharmacy', name: 'Pet Pharmacy', icon: 'bandage-outline', subtitle: 'Medicine & essentials', providerCategoryIds: ['pet-pharmacy'] },
  { id: 'boarding-daycare', name: 'Boarding & Daycare', icon: 'bed-outline', subtitle: 'Overnight & daytime care', providerCategoryIds: ['pet-boarding', 'pet-sitting'] },
] as const satisfies readonly ServiceCategory[];

const legacyTrainingCategory: ServiceCategory = {
  id: 'training',
  name: 'Training (legacy)',
  icon: 'school-outline',
  subtitle: 'Not available in V1',
  providerCategoryIds: ['training'],
};

export const activeProviderCategoryIds = serviceCategories.flatMap(
  ({ providerCategoryIds }) => providerCategoryIds,
);

export function getServiceCategory(id: string | null | undefined): ServiceCategory | undefined {
  return serviceCategories.find((category) => (category.providerCategoryIds as readonly string[]).includes(id ?? ''))
    ?? (id === 'training' ? legacyTrainingCategory : undefined);
}

export function getActiveServiceCategory(name: string | null | undefined): ServiceCategory | undefined {
  return serviceCategories.find((category) => category.name === name || category.id === name);
}
