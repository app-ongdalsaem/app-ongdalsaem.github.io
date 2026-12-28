import { useContext, useEffect } from 'react';
import { Seen } from '../seen';
const nothing = () => undefined;
export const router = { push: nothing, back: nothing, replace: nothing, canGoBack: () => false };
export const useSegments = () => ['(tabs)', 'home'];
export const useRouter = () => router;
export const useLocalSearchParams = () => ({});
export const useIsFocused = () => useContext(Seen);
export const useFocusEffect = (cb: () => void | (() => void)) => { const on = useContext(Seen); useEffect(() => (on ? cb() : undefined), [cb, on]); };
