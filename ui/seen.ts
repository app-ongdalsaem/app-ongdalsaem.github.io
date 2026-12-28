import { createContext } from 'react';
/** Is this part of the page on screen? Out of sight, everything in it stands still. */
export const Seen = createContext(true);
/** The "screen" a part is laid out on: the app sizes itself by the window. */
export const Screen = createContext({ width: 390, height: 844, scale: 1, fontScale: 1 });
