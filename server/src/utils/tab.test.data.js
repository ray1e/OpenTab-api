export const reqAddTabs = {
  // calculations based on previous tabs added when creating debtor
  // new totalAmount: 30(for previous) + 30 = 60
  // paidAmount: 0
  // amountDue: 60
  tabs: [
    {
      debtorId: "67f8a1b2c3d4e5f678901234",
      dateTaken: new Date().toISOString(),
      items: [
        {
          itemName: "Coffee",
          itemPrice: 10,
          itemQuantity: 2, //total = 20
        },
        {
          itemName: "Sandwich",
          itemPrice: 10,
          itemQuantity: 1, //total =10
        },
      ],
    },
/*     {
      debtorId: "67f8a1b2c3d4e5f678901234",
      dateTaken: new Date().toISOString(),
      items: [
        {
          itemName: "Tea",
          itemPrice: 2.5,
          itemQuantity: 1,
        },
      ],
    }, */
  ],
};

export const invalidReqAddTabs = {
  tabs: [
    {
      debtorId: "67f8a1b2c3d4e5f678901234",
      dateTaken: new Date().toISOString(),
      items: [
        {
          itemName: "Coffee",
          itemPrice: "once", // invalid itemPrice type
          itemQuantity: 2,
        },
        {
          itemName: "Sandwich",
          itemPrice: 8,
          itemQuantity: 1,
        },
      ],
    },
    {
      debtorId: "67f8a1b2c3d4e5f678901234",
      dateTaken: new Date().toISOString(),
      items: [
        {
          itemName: "Tea",
          itemPrice: 2.5,
          itemQuantity: 1,
        },
      ],
    },
  ],
};

export const reqUpdateTab = {
  tabPaid: true,
};

// creating items should add 30 to amountDue, totalAmount and trigger paidAmount calculation
export const reqCreateItems = {
  items: [
    {
      itemName: "Latte",
      itemPrice: 10,
      itemQuantity: 1, //total 10
    },
    {
      itemName: "Muffin",
      itemPrice: 10,
      itemQuantity: 2, // total 20
    },
  ],
};
