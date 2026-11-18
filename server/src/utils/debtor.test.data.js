export const reqAddDebtor = {
  name: "simon",
  dateTaken: "2026-10-08T09:00:00.000Z",
  // totalAmount: 30
  // amountDue: 30 - tab cannot be paid when adding
  // paidAmount: 0 - tab cannot have been paid when adding
  items: [
    {
      itemName: "Coffee",
      itemPrice: 10,
      itemQuantity: 2, // total 20 
    },
    {
      itemName: "Sandwich",
      itemPrice: 10,
      itemQuantity: 1, // total 10,
    },
  ],
};

export const resAddDebtor = {
  success: true,
  message: "Debt profile created successfully",
  data: {
    debtor: {
      name: "simon",
    },
    tabs: {
      dateTaken: "2026-10-08T09:00:00.000Z",
      totalAmount: 0,
      tabPaid: false,
      items: [
        {
          itemName: "Coffee",
          itemPrice: 10,
          itemQuantity: 2,
        },
        {
          itemName: "Sandwich",
          itemPrice: 10,
          itemQuantity: 1,
        },
      ],
    },
  },
};
