export const areaGroups = [
  { label: 'Nationwide', areas: ['All Philippines'] },
  { label: 'Luzon', areas: ['Metro Manila', 'Alaminos City, Pangasinan', 'Baguio City'] },
  { label: 'Visayas', areas: ['Cebu City', 'Iloilo City'] },
  { label: 'Mindanao', areas: ['Davao City'] },
];

export const areas = areaGroups.flatMap(({ areas: groupAreas }) => groupAreas);
