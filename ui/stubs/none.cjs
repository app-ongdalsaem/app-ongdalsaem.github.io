// A phone-only module (haptics, notifications, secure storage …): every name exists, does nothing.
const quiet = () => Promise.resolve(null);
const kept = new Map();   // this visit only
const feel = new Proxy({}, { get: () => () => undefined });
module.exports = Object.create(new Proxy({ __esModule: true, feel }, { get: (t, k) => k in t ? t[k] : k === 'default' ? { getItem: async (k) => kept.get(k) ?? null, setItem: async (k, v) => { kept.set(k, v); }, removeItem: async (k) => { kept.delete(k); }, multiGet: async () => [] } : k === 'getLocales' ? () => [{ languageCode: document.documentElement.lang, languageTag: document.documentElement.lang }] : /^[A-Z]\w*(Type|Style|Status)$/.test(String(k)) ? {} : /^add\w*Listener$/.test(String(k)) ? () => ({ remove() {} }) : /^[A-Z][a-z]/.test(String(k)) ? () => null : quiet }));
