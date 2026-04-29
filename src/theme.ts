export const colors = {
  primary: '#7f5353',
  primaryContainer: '#ffc5c5',
  primaryFixed: '#ffdad9',
  primaryFixedDim: '#f1b8b9',
  onPrimary: '#ffffff',
  onPrimaryFixed: '#311213',
  onPrimaryFixedVariant: '#643c3c',
  onPrimaryContainer: '#7b4f50',
  inversePrimary: '#f1b8b9',

  secondary: '#615b6e',
  secondaryContainer: '#e8dff5',
  secondaryFixed: '#e8dff5',
  secondaryFixedDim: '#cbc3d8',
  onSecondary: '#ffffff',
  onSecondaryContainer: '#686174',
  onSecondaryFixed: '#1e1929',
  onSecondaryFixedVariant: '#494455',

  tertiary: '#6e5a50',
  tertiaryContainer: '#e8cec1',
  tertiaryFixed: '#f8ddd0',
  tertiaryFixedDim: '#dbc1b5',
  onTertiary: '#ffffff',
  onTertiaryContainer: '#6a574d',
  onTertiaryFixed: '#261811',
  onTertiaryFixedVariant: '#55433a',

  background: '#fef8f4',
  onBackground: '#1d1b19',
  surface: '#fef8f4',
  surfaceBright: '#fef8f4',
  surfaceDim: '#ded9d5',
  surfaceVariant: '#e7e1de',
  surfaceTint: '#7f5353',
  surfaceContainer: '#f3ede9',
  surfaceContainerLow: '#f8f2ef',
  surfaceContainerLowest: '#ffffff',
  surfaceContainerHigh: '#ede7e3',
  surfaceContainerHighest: '#e7e1de',
  inverseSurface: '#32302e',
  inverseOnSurface: '#f5f0ec',
  onSurface: '#1d1b19',
  onSurfaceVariant: '#514443',

  outline: '#837373',
  outlineVariant: '#d5c2c2',

  error: '#ba1a1a',
  errorContainer: '#ffdad6',
  onError: '#ffffff',
  onErrorContainer: '#93000a',

  // Bottom-bar accents matching the rose-x Tailwind utility classes used by Stitch
  rose50: '#fff1f2',
  rose100: '#ffe4e6',
  rose300: '#fda4af',
  rose400: '#fb7185',
  rose500: '#f43f5e',
  zinc400: '#a1a1aa',
};

export const spacing = {
  unit: 4,
  stackSm: 8,
  stackMd: 16,
  stackLg: 32,
  gutterCard: 16,
  marginPage: 24,
};

export const radii = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 24,
  '3xl': 32,
  full: 9999,
};

// Headlines use Amatic SC (handwritten display face); body uses Varela Round
// (rounded sans). Both are loaded in App.tsx via @expo-google-fonts.
// fontWeight is intentionally omitted when fontFamily is set — the font file
// already carries the weight (e.g. AmaticSC_700Bold), and adding fontWeight
// would force RN to synthesise a fake-bold over an already-bold glyph.
export const fonts = {
  displayBold: 'AmaticSC_700Bold',
  displayRegular: 'AmaticSC_400Regular',
  bodyRegular: 'VarelaRound_400Regular',
};

export const typography = {
  displayAccent: { fontFamily: fonts.displayBold, fontSize: 36, lineHeight: 44, letterSpacing: -0.6 },
  headlineLg: { fontFamily: fonts.displayBold, fontSize: 28, lineHeight: 36 },
  headlineMd: { fontFamily: fonts.displayBold, fontSize: 22, lineHeight: 28 },
  bodyLg: { fontFamily: fonts.bodyRegular, fontSize: 18, lineHeight: 26 },
  bodyMd: { fontFamily: fonts.bodyRegular, fontSize: 16, lineHeight: 24 },
  labelSm: { fontFamily: fonts.bodyRegular, fontSize: 12, lineHeight: 16, letterSpacing: 0.6 },
};

export const shadows = {
  ambientPrimary: {
    shadowColor: '#7f5353',
    shadowOpacity: 0.12,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 16 },
    elevation: 6,
  },
  card: {
    shadowColor: '#7f5353',
    shadowOpacity: 0.1,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  bottomBar: {
    shadowColor: '#ffc5c5',
    shadowOpacity: 0.4,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: -10 },
    elevation: 16,
  },
  fab: {
    shadowColor: '#ffc5c5',
    shadowOpacity: 0.6,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 12 },
    elevation: 12,
  },
};

export const TOP_BAR_HEIGHT = 72;
export const BOTTOM_BAR_HEIGHT = 88;

export const heroAvatar =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDqKkd0GTLzmrliKNnzQR73uM0e7Iu6eOY6f6NovklV0XWFQ2tC4JQ-LO4-6k5nChJ27NAwcJazfcQmlRvNAwyUtN-kr3ZgnImfKCJVfFU9-GexJflssFsOX1whp_-ZIcGIEqZ0v91Y_75cP9dPU_o6_KpAmqEHh9TeivAXCAnGup2YeCnjaqi2xhkAkWX-ULAeaWPohqf0_95Fi8syzqdomfkY4Q-LFQSHc3HMzJ9qiai8SUBPrPGpMjPQGo_LspoCH2QOEhBeNqUC';

export const logoUrl =
  'https://lh3.googleusercontent.com/aida/ADBb0uhPBBDuhbgJtjsGUpTJhdf7TM3R6P-Qo0jiycw09EM5GSgiQo_sraDs2Wy4-S3i_s-WnyDTzmaQvgD2iBJg01Vz7huyjQdTEEmYKtvSA-I1CbqGmFCOsX9KGY8RYB_2ZvCIbffXTXUCUj9VGyiVrFxSK4oKCDM5axwOUc7IyGFw4FgIMc3plWgivZpTcZh8Dnn7v0oyrDauuJm8SLfGqu_2TnY2lyPuyIPkNvUEVGf9wHKt5XbfYAzg6bt4ufuT6N10N29ZoSCjUcE';
