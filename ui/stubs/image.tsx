import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
/** expo-image: a picture, or a white picture drawn in `tintColor` (its alpha as the mask). */
const uri = (s: any): string | undefined => { const u = typeof s === 'string' ? s : s?.uri; return u && !/^(https?:|data:|\/)/.test(u) ? new URL(u, import.meta.url).href : u; };
export function Image({ source, style, tintColor, contentFit = 'cover', onLoad, accessible }: any) {
  const src = uri(source), s = StyleSheet.flatten(style) as any || {}, tint = tintColor ?? s.tintColor;
  const size = contentFit === 'fill' ? '100% 100%' : contentFit;
  useEffect(() => { if (tint) onLoad?.(); }, []);
  return (
    <View style={[{ overflow: 'hidden' }, s]} aria-hidden={accessible === false}>
      {src ? tint
        ? <div style={{ position: 'absolute', inset: 0, background: tint, WebkitMask: `url("${src}") center/${size} no-repeat`, mask: `url("${src}") center/${size} no-repeat` }} />
        : <img src={src} alt="" draggable={false} onLoad={() => onLoad?.()} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', maxWidth: 'none', objectFit: contentFit }} /> : null}
    </View>
  );
}
