/* Dates are plain text, like 2027-01-20, so no time zone can shift them by a day. */
const read = (iso: string) => new Date(`${iso}T00:00:00Z`);
const write = (date: Date) => date.toISOString().slice(0, 10);

export const weekdayOf = (iso: string) => read(iso).getUTCDay();
export const today = () => { const d = new Date(); return write(new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))); };
export const addDays = (iso: string, n: number) => write(new Date(read(iso).getTime() + n * 86400000));
/** The same day in another month, or that month's last day. */
export const addMonths = (iso: string, n: number) => {
  const d = read(iso), last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n + 1, 0));
  return write(new Date(Date.UTC(last.getUTCFullYear(), last.getUTCMonth(), Math.min(d.getUTCDate(), last.getUTCDate()))));
};
export const sayDate = (iso: string, locale = 'en-US', style: Intl.DateTimeFormatOptions = { dateStyle: 'long' }) => new Intl.DateTimeFormat(locale, { ...style, timeZone: 'UTC' }).format(read(iso));
