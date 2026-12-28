import { View } from 'react-native';
export function LinearGradient({ colors, locations, start = { x: .5, y: 0 }, end = { x: .5, y: 1 }, style, children, ...rest }: any) {
  const a = Math.atan2(end.y - start.y, end.x - start.x) * 180 / Math.PI + 90;
  return <View {...rest} style={[style, { backgroundImage: `linear-gradient(${a}deg, ${colors.map((c: string, i: number) => `${c} ${(locations ? locations[i] : i / (colors.length - 1)) * 100}%`).join(', ')})` } as any]}>{children}</View>;
}
