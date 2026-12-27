export const WEEKDAYS = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'] as const;
export const WEEKDAYS_SHORT = ['日', '一', '二', '三', '四', '五', '六'] as const;

export function pad2(value: number) {
  return String(value).padStart(2, '0');
}

export function toDateKey(value: Date = new Date()) {
  return `${value.getFullYear()}-${pad2(value.getMonth() + 1)}-${pad2(value.getDate())}`;
}

export function dateKeyFromParts(year: number, monthIndex: number, day: number) {
  return `${year}-${pad2(monthIndex + 1)}-${pad2(day)}`;
}

export function parseDateKey(key: string) {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

export function addDays(key: string, amount: number) {
  const date = parseDateKey(key);
  date.setDate(date.getDate() + amount);
  return toDateKey(date);
}

function utcDayNumber(key: string) {
  const [year, month, day] = key.split('-').map(Number);
  return Math.floor(Date.UTC(year, month - 1, day) / 86400000);
}

export function daysBetween(fromKey: string, toKey: string) {
  return utcDayNumber(toKey) - utcDayNumber(fromKey);
}

export function daysUntil(dateKey: string, todayKey: string = toDateKey()) {
  return daysBetween(todayKey, dateKey);
}

export function daysInMonth(year: number, monthIndex: number) {
  return new Date(year, monthIndex + 1, 0).getDate();
}

export function firstWeekday(year: number, monthIndex: number) {
  return new Date(year, monthIndex, 1).getDay();
}

export function addMonths(year: number, monthIndex: number, delta: number) {
  const value = new Date(year, monthIndex + delta, 1);
  return { year: value.getFullYear(), monthIndex: value.getMonth() };
}

export function monthKey(year: number, monthIndex: number) {
  return `${year}-${pad2(monthIndex + 1)}`;
}

export function monthTitle(year: number, monthIndex: number) {
  return `${year}年${monthIndex + 1}月`;
}

export function formatDateWithWeekday(key: string) {
  const date = parseDateKey(key);
  return `${date.getMonth() + 1}月${date.getDate()}日 ${WEEKDAYS[date.getDay()]}`;
}

export function formatDateShort(key: string) {
  const date = parseDateKey(key);
  return `${date.getMonth() + 1}月${date.getDate()}日`;
}

export function formatFullDate(key: string) {
  const date = parseDateKey(key);
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
}

export function formatClock(iso: string) {
  const date = new Date(iso);
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

export function formatCompactNumber(value: number) {
  return new Intl.NumberFormat('zh-CN').format(value);
}

export function greetingForHour(hour: number) {
  if (hour < 6) return '夜深了';
  if (hour < 11) return '早上好';
  if (hour < 14) return '中午好';
  if (hour < 18) return '下午好';
  return '晚上好';
}

export function parseTimeToMinutes(value: string) {
  const [hours, minutes] = value.split(':').map(Number);
  return hours * 60 + minutes;
}
