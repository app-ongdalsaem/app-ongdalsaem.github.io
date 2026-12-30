import { forwardRef, useContext } from 'react';
import { StyleSheet, Text as T, TextInput as I } from '../node_modules/react-native-web/dist/index.js';
import { Screen } from '../seen';
export * from '../node_modules/react-native-web/dist/index.js';
export const useWindowDimensions = () => useContext(Screen);
/** The app's fonts by file name → the same families on the web. */
const FAMILY: Record<string, string> = { NotoSansKR: '"Noto Sans KR"', Nunito: 'Nunito', Fraunces: 'Fraunces', Outfit: 'Outfit', Manrope: 'Manrope', Kalam: 'Kalam', NanumPenScript: '"Nanum Pen Script"', GoogleSans: '"Google Sans"', Gaegu: 'Gaegu', NTR: 'NTR,"Noto Sans KR"' };
const WEIGHT: Record<string, string> = { Light: '300', Regular: '400', Medium: '500', SemiBold: '600', Bold: '700' };
const web = (style: any) => { const s: any = StyleSheet.flatten(style) || {}, m = /^(\w+)-(\w+)$/.exec(s.fontFamily || ''); return [style, m && FAMILY[m[1]] ? { fontFamily: `${FAMILY[m[1]]},system-ui,sans-serif`, fontWeight: WEIGHT[m[2]] } : null]; };
export const TextInput = forwardRef(({ style, maxFontSizeMultiplier, ...rest }: any, ref: any) => <I ref={ref} {...rest} style={web(style)} />);
export function Text({ style, maxFontSizeMultiplier, adjustsFontSizeToFit, minimumFontScale, ellipsizeMode, ...rest }: any) {
  return <T {...rest} style={web(style)} />;
}
export const Alert = { alert: (title: string, _: unknown, buttons: any) => { import('../dialog').then((m) => m.ask(title, buttons)); } };
export const TurboModuleRegistry = { get: () => null, getEnforcing: () => ({}) };
