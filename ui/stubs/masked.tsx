import { useId, Children } from 'react';
import { StyleSheet, View } from 'react-native';
/** Frosted letters: the mask's own letters, filled with the frost layer's colour and strength. */
export default function MaskedView({ maskElement, children, style }: any) {
  const id = `m${useId().replace(/\W/g, '')}`, last: any = Children.toArray(children).at(-1), s: any = StyleSheet.flatten(last?.props?.style) || {};
  return (
    <View style={[style, { opacity: s.opacity ?? 1, filter: `url(#${id})` } as any]} aria-hidden>
      <svg width="0" height="0" style={{ position: 'absolute' }}><filter id={id} colorInterpolationFilters="sRGB"><feFlood floodColor={s.backgroundColor} /><feComposite in2="SourceAlpha" operator="in" /></filter></svg>
      {maskElement}
    </View>
  );
}
