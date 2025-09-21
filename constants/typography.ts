import { TextStyle } from 'react-native';

interface Typography {
  h1: TextStyle;
  h2: TextStyle;
  h3: TextStyle;
  h4: TextStyle;
  bodyLarge: TextStyle;
  body: TextStyle;
  bodySmall: TextStyle;
  caption: TextStyle;
  captionSmall: TextStyle;
  button: TextStyle;
  buttonSmall: TextStyle;
}

export const Typography: Typography = {
  // Heading
  h1: { fontSize: 28, lineHeight: 36, fontWeight: '700' },
  h2: { fontSize: 24, lineHeight: 32, fontWeight: '700' },
  h3: { fontSize: 20, lineHeight: 28, fontWeight: '600' },
  h4: { fontSize: 18, lineHeight: 26, fontWeight: '600' },

  // Body
  bodyLarge: { fontSize: 16, lineHeight: 24, fontWeight: '400' },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' },
  bodySmall: { fontSize: 14, lineHeight: 20, fontWeight: '400' },

  // Caption
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
  captionSmall: { fontSize: 12, lineHeight: 16, fontWeight: '400' },

  // Button
  button: { fontSize: 16, lineHeight: 24, fontWeight: '600' },
  buttonSmall: { fontSize: 14, lineHeight: 20, fontWeight: '600' },
};