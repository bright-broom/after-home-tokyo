/** クーリング・オフの最終日。書面を受け取った日を1日目として8日目。日付として正しくなければ null */
export function lastDay(received: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(received);
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  // 年を打っている途中は「0020年」のような日付が届くので、期限を出さない
  if (year < 2000 || date.getUTCMonth() !== month - 1) return null;
  date.setUTCDate(date.getUTCDate() + 7);
  return date;
}
