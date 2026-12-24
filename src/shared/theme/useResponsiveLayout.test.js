const { describe, expect, test } = require('@jest/globals');
const { getResponsiveLayout } = require('./useResponsiveLayout');

describe('getResponsiveLayout', () => {
  test('uses compact, standard and tablet breakpoints with safe bottom clearance', () => {
    expect(getResponsiveLayout(360, 24)).toMatchObject({ breakpoint: 'compact', horizontalPadding: 14, gridColumns: 2, bottomNavClearance: 132 });
    expect(getResponsiveLayout(380, 0)).toMatchObject({ breakpoint: 'standard', horizontalPadding: 20, gridColumns: 2 });
    expect(getResponsiveLayout(599, 0).isTablet).toBe(false);
    expect(getResponsiveLayout(600, 34)).toMatchObject({ breakpoint: 'tablet', isTablet: true, horizontalPadding: 32, contentMaxWidth: 680, gridColumns: 3, bottomNavClearance: 142 });
    expect(getResponsiveLayout(900, 0).gridColumns).toBe(4);
  });
});
