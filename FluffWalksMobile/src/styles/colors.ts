export const colors = {
  // Primary Blues
  primary: {
    50: '#E3F2FD',
    100: '#BBDEFB',
    200: '#90CAF9',
    300: '#64B5F6',
    400: '#42A5F5',
    500: '#2196F3', // Main blue
    600: '#1E88E5',
    700: '#1976D2',
    800: '#1565C0',
    900: '#0D47A1',
  },

  // Primary Yellows
  secondary: {
    50: '#FFFDE7',
    100: '#FFF9C4',
    200: '#FFF59D',
    300: '#FFF176',
    400: '#FFEE58',
    500: '#FFD700', // Main yellow
    600: '#FDD835',
    700: '#FBC02D',
    800: '#F9A825',
    900: '#F57F17',
  },

  // Muted Reds (as faded yellows/browns)
  error: {
    50: '#FEF7E0',
    100: '#FDE8B3',
    200: '#FCD980',
    300: '#FBCA4D',
    400: '#FABB1A',
    500: '#E6A800', // Muted red as faded yellow
    600: '#B38500',
    700: '#806200',
    800: '#4D3A00',
    900: '#1A1200',
  },

  // Muted Greens (as grays)
  success: {
    50: '#F5F5F5',
    100: '#E0E0E0',
    200: '#BDBDBD',
    300: '#9E9E9E',
    400: '#757575',
    500: '#616161', // Muted green as gray
    600: '#424242',
    700: '#212121',
    800: '#1A1A1A',
    900: '#0D0D0D',
  },

  // Neutrals
  neutral: {
    50: '#FAFAFA',
    100: '#F5F5F5',
    200: '#EEEEEE',
    300: '#E0E0E0',
    400: '#BDBDBD',
    500: '#9E9E9E',
    600: '#757575',
    700: '#616161',
    800: '#424242',
    900: '#212121',
  },

  // Background gradients
  background: {
    primary: '#E3F2FD', // Light blue
    secondary: '#FFFDE7', // Light yellow
    gradient: ['#E3F2FD', '#FFFDE7'], // Blue to yellow
  },

  // Text colors
  text: {
    primary: '#1976D2', // Dark blue
    secondary: '#F57F17', // Dark yellow
    muted: '#757575', // Gray
    light: '#FFFFFF',
  }
};

export default colors;
