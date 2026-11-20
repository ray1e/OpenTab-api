export const calculateTabTotalsFromItems = (tab) => {
  if (!tab) {
    throw new Error("Tab is required");
  }

  if (!Array.isArray(tab.items)) {
    throw new Error("Items in tab should be an array");
  }
  //calculate totalAmount
  const totalAmount = tab.items.reduce(
    (total, item) => total + item.itemPrice * item.itemQuantity,
    0
  );

  //calculate paidAmount
  const paidAmount = tab.items.reduce(
    (total, item) =>
      total + (item.itemPaid ? item.itemPrice * item.itemQuantity : 0),
    0
  );

  ///calculate amountDue = totalAmount - paidAmount
  const amountDue = totalAmount - paidAmount;
  return { totalAmount, paidAmount, amountDue };
};
