const currencyFormat = Intl.NumberFormat("en-KE", {
  style: "currency",
  currency: "KES",
  currencyDisplay: "symbol",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

export const formatCurrency = (number) => {
  if (typeof number !== "number") {
    return "Invalid number";
  }
  return currencyFormat.format(number);
};
