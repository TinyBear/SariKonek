export const radii = {
  none: 0,
  xs: 6,
  sm: 8,
  md: 12,
  lg: 16,
  full: 9999,
} as const;

export type Radii = typeof radii;