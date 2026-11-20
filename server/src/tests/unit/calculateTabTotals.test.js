import { calculateTabTotalsFromItems } from "../../utils/calculateTabTotals.js";

const mixedPaidTab = {
  _id: "6acb87c6c57c0d164b772b12",
  debtorId: "6acb87c6c57c0d164b772b11",
  dateTaken: "2026-10-08T09:00:00.000Z",
  tabPaid: false, //totalAmount 300, paidAmount 100, amountDue 200
  items: [
    {
      itemName: "Sandwich",
      itemPrice: 100,
      itemQuantity: 1,
      itemPaid: false,
      _id: "6acb87c6c57c0d164b772b14",
    },
    {
      itemName: "Kebab",
      itemPrice: 100,
      itemQuantity: 1,
      itemPaid: false,
      _id: "6acdde19ad8e7d85d0e64555",
    },
    {
      itemName: "Coffee",
      itemPrice: 50,
      itemQuantity: 2,
      itemPaid: true,
      _id: "6acdde19ad8e7d85d0e64554",
      datePaid: "2026-10-08T09:00:00.000Z",
    },
  ],
  createdAt: "2026-10-11T12:57:42.799Z",
  updatedAt: "2026-11-16T08:08:42.873Z",
};

const fullyPaidTab = {
  _id: "6acb87c6c57c0d164b772b12",
  debtorId: "6acb87c6c57c0d164b772b11",
  dateTaken: "2026-10-08T09:00:00.000Z",
  tabPaid: true, //total of items is 300
  items: [
    {
      itemName: "Sandwich",
      itemPrice: 100,
      itemQuantity: 1,
      itemPaid: true, // total 100
      _id: "6acb87c6c57c0d164b772b14",
    },
    {
      itemName: "Kebab",
      itemPrice: 100,
      itemQuantity: 1, //total 100
      itemPaid: true,
      _id: "6acdde19ad8e7d85d0e64555",
    },
    {
      itemName: "Coffee",
      itemPrice: 50,
      itemQuantity: 2, //total 100
      itemPaid: true,
      _id: "6acdde19ad8e7d85d0e64554",
      datePaid: "2026-10-08T09:00:00.000Z",
    },
  ],
  createdAt: "2026-10-11T12:57:42.799Z",
  updatedAt: "2026-11-16T08:08:42.873Z",
};

const itemsEmptyTab = {
  _id: "6acb87c6c57c0d164b772b12",
  debtorId: "6acb87c6c57c0d164b772b11",
  dateTaken: "2026-10-08T09:00:00.000Z",
  tabPaid: false,
  items: [],
  createdAt: "2026-10-11T12:57:42.799Z",
  updatedAt: "2026-11-16T08:08:42.873Z",
};
describe("calculateTabTotalsFromItems", () => {
  it("throws when tab is missing", () => {
    function calculateTabTotals() {
      calculateTabTotalsFromItems();
    }

    expect(calculateTabTotals).toThrow(new Error("Tab is required"));
  });

  it("throws when items is not an array", () => {
    function calculateTabtotals() {
      calculateTabTotalsFromItems({ items: "not an array" });
    }

    expect(calculateTabtotals).toThrow(
      new Error("Items in tab should be an array")
    );
  });

  it("returns zero totals for an empty items array", () => {
    const { totalAmount, paidAmount, amountDue } =
      calculateTabTotalsFromItems(itemsEmptyTab);

    expect(totalAmount).toBe(0);
    expect(paidAmount).toBe(0);
    expect(amountDue).toBe(0);
  });

  it("calculates totals for an entirely paid tab", () => {
    const { totalAmount, paidAmount, amountDue } =
      calculateTabTotalsFromItems(fullyPaidTab);

    expect(totalAmount).toBe(300);
    expect(amountDue).toBe(0);
    expect(paidAmount).toBe(300);
  });

  it("calculates totals for a mixed paid/unpaid tab", () => {
    const { totalAmount, paidAmount, amountDue } =
      calculateTabTotalsFromItems(mixedPaidTab);
    expect(totalAmount).toBe(300);
    expect(amountDue).toBe(200);
    expect(paidAmount).toBe(100);
  });
});
