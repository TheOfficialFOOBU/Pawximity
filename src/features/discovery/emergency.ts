export function getEmergencyUnavailableCopy(pathway: string) {
  return {
    title: `${pathway} directory isn't available yet`,
    description: 'There are no emergency contacts to show in this directory yet.',
  };
}
