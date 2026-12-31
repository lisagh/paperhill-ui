import type { ComponentRef } from 'react';
import { Platform, type View } from 'react-native';

/** What a ref to a View or Pressable holds. */
export type Box = ComponentRef<typeof View>;

/** Names a part for style sheets on the web, as data-part="…". Other platforms have no style sheets. */
export const part = (name: string, more?: Record<string, string | undefined>) =>
  (Platform.OS === 'web' ? { dataSet: { part: name, ...more } } : null);

/** Attributes that react-native-web passes on to the browser but React Native has no types for. */
export const web = (props: Record<string, unknown>) => (Platform.OS === 'web' ? props : {});
