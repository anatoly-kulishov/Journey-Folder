import type { Money, Trip } from "./types";

export function formatMoney(money: Money): string {
  const amount = Number.isInteger(money.amount)
    ? String(money.amount)
    : money.amount.toFixed(2);
  return `${amount} ${money.currency}`;
}

/** One optional manual conversion to home currency. */
export function formatMoneyWithApprox(money: Money, trip: Trip): string {
  const base = formatMoney(money);
  if (
    trip.fxRate === undefined ||
    !trip.fxForeignCurrency ||
    money.currency !== trip.fxForeignCurrency ||
    money.currency === trip.homeCurrency
  ) {
    return base;
  }
  const approx = money.amount * trip.fxRate;
  const rounded = Math.round(approx);
  return `${base} · примерно ${rounded} ${trip.homeCurrency}`;
}
