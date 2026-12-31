const paths = {
  check: 'M3.5 9.5 7.2 13.2 14.5 5', minus: 'M3 9h12', plus: 'M3 9h12M9 3v12', close: 'M4 4l10 10M14 4 4 14', up: 'M4 11.5 9 6.500l5 5', down: 'M4 6.500 9 11.5l5-5', left: 'M11.5 4 6.500 9l5 5', right: 'M6.500 4l5 5-5 5',
  search: 'M7.500 12.500a5 5 0 1 0 0-10 5 5 0 0 0 0 10ZM11.200 11.200 15.500 15.500', calendar: 'M3 4.500h12v10.500H3ZM3 7h12M11 11.500h1', info: 'M9 3.500v.2M9 8v7', alert: 'M9 3v7M9 14.300v.2', more: 'M3 9h.1M9 9h.1M15 9h.1', menu: 'M3 4.500h12M3 9h12M3 13.500h12', upload: 'M9 11.500V3M5.500 6.500 9 3l3.500 3.500M3 15h12',
};
export type IconName = keyof typeof paths;

/** A small sign in the color of the text around it. The control around it gives the name. */
export const Icon = ({ name }: { name: IconName }) => (
  <svg className="ph-icon" viewBox="0 0 18 18" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={paths[name]} /></svg>
);
