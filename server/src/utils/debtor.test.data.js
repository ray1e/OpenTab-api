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
      _id: expect.any(String),
      name: "simon",
      debtorTotalAmount: 30,
      debtorPaidAmount: 0,
      debtorAmountDue: 30,
      createdAt: expect.any(String),
      updatedAt: expect.any(String),
    },
    tabs: {
      _id: expect.any(String),
      debtorId: expect.any(String),
      dateTaken: "2026-10-08T09:00:00.000Z",
      tabPaid: false,
      tabTotalAmount: 30,
      tabPaidAmount: 0,
      tabAmountDue: 30,
      items: [
        {
          _id: expect.any(String),
          itemName: "Coffee",
          itemPrice: 10,
          itemQuantity: 2,
          itemPaid: false,
        },
        {
          _id: expect.any(String),
          itemName: "Sandwich",
          itemPrice: 10,
          itemQuantity: 1,
          itemPaid: false,
        },
      ],
      createdAt: expect.any(String),
      updatedAt: expect.any(String),
    },
  },
};
