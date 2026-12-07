export const calculateTotalsFromItems = (items) => {
  if (!Array.isArray(items)) {
    throw new Error("Items should be an array");
  }

  if (items.length === 0) {
    return { totalAmount: 0, paidAmount: 0, amountDue: 0 };
  }

  const totalAmount = items.reduce(
    (total, item) => total + item.itemPrice * item.itemQuantity,
    0
  );

  const paidAmount = items.reduce(
    (total, item) =>
      total + (item.itemPaid ? item.itemPrice * item.itemQuantity : 0),
    0
  );

  const amountDue = totalAmount - paidAmount;
  return { totalAmount, paidAmount, amountDue };
};
