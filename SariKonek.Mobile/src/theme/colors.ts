export const colors = {
  // Brand & accents (from SariKonek UI design)
  primary: '#F0833A',        // Primary button & active outline orange
  primaryDark: '#D96B27',    // Pressed / high-contrast orange
  primaryLight: '#FDE9D9',   // Soft peach pill & subtle highlight fill
  waveCoral: '#F26430',      // Top & bottom decorative wave accent
  accent: '#F0833A',
  accentLight: '#FDE9D9',

  // Backgrounds & surfaces
  background: '#FDF7F2',     // Warm cream screen background
  surface: '#FBF3EC',        // Input field & unselected card surface
  surfaceElevated: '#FFFFFF',
  surfaceMuted: '#F5EAE0',

  // Text & borders
  textPrimary: '#3D2722',    // Dark espresso brown wordmark & headings
  textSecondary: '#5C433C',  // Subtitle & secondary labels
  textMuted: '#7D746E',      // Input placeholder text
  textInverse: '#FFFFFF',
  border: '#DFD6CE',         // Input & unselected role card border
  borderActive: '#F0833A',   // Selected role card border ("Customer" / "Store")

  // Feedback states
  success: '#1E7E48',
  successLight: '#E6F5EC',
  warning: '#B45309',
  warningLight: '#FEF3C7',
  danger: '#B91C1C',
  dangerLight: '#FEE2E2',
  info: '#1D4ED8',
  infoLight: '#DBEAFE',

  // Order statuses (API values)
  orderStatus: {
    Pending: {
      bg: '#FEF3C7',
      text: '#92400E',
      border: '#FCD34D',
    },
    Processing: {
      bg: '#DBEAFE',
      text: '#1E40AF',
      border: '#93C5FD',
    },
    ReadyForPickup: {
      bg: '#E6F5EC',
      text: '#166534',
      border: '#86EFAC',
    },
    Completed: {
      bg: '#FDE9D9',
      text: '#9A3412',
      border: '#FDBA74',
    },
    Cancelled: {
      bg: '#FEE2E2',
      text: '#991B1B',
      border: '#FCA5A5',
    },
  },
} as const;

export type Colors = typeof colors;