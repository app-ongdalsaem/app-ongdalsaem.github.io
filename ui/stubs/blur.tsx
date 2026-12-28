import { View } from 'react-native';
/** expo-blur: the same strengths and tints it uses on the web. */
export const BlurView = ({ intensity = 50, tint, style, children, ...rest }: any) => <View {...rest} style={[style, { backdropFilter: `saturate(180%) blur(${intensity * .2}px)`, WebkitBackdropFilter: `saturate(180%) blur(${intensity * .2}px)`, backgroundColor: tint === 'dark' ? `rgba(25,25,25,${intensity / 100 * .78})` : `rgba(249,249,249,${intensity / 100 * .78})` } as any]}>{children}</View>;
