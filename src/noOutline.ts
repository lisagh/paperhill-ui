import { Platform, type ViewStyle } from 'react-native';

/** Turns off the browser's own focus outline. Use it only where the component draws its own ring. */
export const noOutline = (Platform.OS === 'web' ? { outlineStyle: 'none' } : {}) as ViewStyle;
