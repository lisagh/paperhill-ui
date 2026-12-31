declare module '*?raw' { const text: string; export default text; }
interface ImportMeta { readonly env: Record<string, string | undefined>; glob<T>(pattern: string): Record<string, () => Promise<T>> }
declare module 'papercraft/templates/popup-3d/harness.js' { export const MOODS: Record<string, object>; }
