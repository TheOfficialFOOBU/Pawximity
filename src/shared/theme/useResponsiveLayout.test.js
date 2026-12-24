const { describe, expect, test } = require('@jest/globals');
const { getResponsiveLayout } = require('./useResponsiveLayout');

describe('getResponsiveLayout', () => {
  test('uses compact, standard and tablet breakpoints with safe bottom clearance', () => {
    expect(getResponsiveLayout(360, 24)).toMatchObject({ breakpoint: 'compact', horizontalPadding: 16, gridColumns: 2, bottomNavClearance: 164 });
    expect(getResponsiveLayout(380, 0)).toMatchObject({ breakpoint: 'standard', horizontalPadding: 16, gridColumns: 2 });
    expect(getResponsiveLayout(599, 0).isTablet).toBe(false);
    expect(getResponsiveLayout(600, 34)).toMatchObject({ breakpoint: 'tablet', isTablet: true, horizontalPadding: 16, contentMaxWidth: 680, gridColumns: 3, bottomNavClearance: 174 });
    expect(getResponsiveLayout(900, 0).gridColumns).toBe(4);
  });
});
