/** 見積書の数字。入力欄の文字のまま受け取る */
export interface Quote {
  kwh: string;
  use: string;
  yen: string;
  cost: string;
}

const positive = (text: string) => {
  const value = Number(text);
  return text !== '' && Number.isFinite(value) && value >= 0 ? value : NaN;
};

/** 1年に減る電気代（円）と、費用を回収するまでの年数。計算できない値は null */
export function payback(quote: Quote): { saved: number | null; years: number | null } {
  const saved = (positive(quote.kwh) * Math.min(positive(quote.use), 100) * positive(quote.yen)) / 100;
  const years = (positive(quote.cost) * 10000) / saved;
  return { saved: Number.isFinite(saved) ? saved : null, years: Number.isFinite(years) && years > 0 ? years : null };
}
