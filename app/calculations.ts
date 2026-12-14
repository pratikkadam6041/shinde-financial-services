/** Monthly contributions at the end of each month with a nominal annual rate. */
export function savingsProjection(monthly: number, years: number, annualRate: number) {
  const contribution = Math.max(0, Math.min(10_000_000, Number.isFinite(monthly) ? monthly : 0));
  const months = Math.max(0, Math.min(60, Number.isFinite(years) ? years : 0)) * 12;
  const rate = Math.max(0, Math.min(30, Number.isFinite(annualRate) ? annualRate : 0)) / 1200;
  const future = rate === 0 ? contribution * months : contribution * ((Math.pow(1 + rate, months) - 1) / rate);
  return { invested: contribution * months, future };
}
/** End-of-month contribution needed to reach a future target, before fees, tax and inflation. */
export function monthlyForTarget(target: number, years: number, annualRate: number) {
  const desired=Math.max(0,Math.min(1_000_000_000,Number.isFinite(target)?target:0));
  const months=Math.max(0,Math.min(60,Number.isFinite(years)?years:0))*12;
  const rate=Math.max(0,Math.min(30,Number.isFinite(annualRate)?annualRate:0))/1200;
  if(!months)return null;
  return desired/(rate===0?months:(Math.pow(1+rate,months)-1)/rate);
}
export function seasonalTheme(selected: string, month: number) {
  if (selected !== "auto") return selected;
  return month === 3 ? "finance" : month >= 4 && month <= 6 ? "summer" : month === 11 || month === 12 || month === 1 ? "winter" : "classic";
}
