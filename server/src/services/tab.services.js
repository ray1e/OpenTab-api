import Tab from "../models/tab.model.js";
import Debtor from "../models/debtor.model.js";
import mongoose from "mongoose";
import { calculateTotalsFromItems } from "../utils/calculateTabTotals.js";
import { updateDebtorTotals } from "./debtor.services.js";

let transactionOptions = {
  ReadPreference: "primary",
  ReadConcern: { level: "local" },
  WriteConcern: { w: "majority" },
};

export const addNewTab = async (tab) => {
  const debtorExists = await Debtor.exists({ _id: tab.debtorId });
  if (!debtorExists) {
    const error = new Error("Debtor not found");
    error.statusCode = 404;
    throw error;
  }
  const session = await mongoose.startSession();
  try {
    const transactionResults = await session.withTransaction(async () => {
      const [createdTab] = await Tab.create([{ ...tab }], { session });

      const { totalAmount, paidAmount, amountDue } = calculateTotalsFromItems(
        tab.items
      );

      const debtorId = createdTab.debtorId;

      await updateDebtorTotals({
        debtorId,
        totalAmountDelta: totalAmount,
        paidAmountDelta: paidAmount,
        amountDueDelta: amountDue,
        session,
      });

      return {
        ...createdTab.toObject(),
        tabTotalAmount: totalAmount,
        tabPaidAmount: paidAmount,
        tabAmountDue: amountDue,
      };
    }, transactionOptions);
    return transactionResults;
  } finally {
    await session.endSession();
  }
};

export const updateTab = async (tabId, body) => {
  const updatedDocument = await Tab.findByIdAndUpdate(
    { _id: tabId },
    { ...body },
    { returnDocument: "after", runValidators: "true" }
  );

  if (!updatedDocument) {
    const error = new Error("Tab not found");
    error.statusCode = 404;
    throw error;
  }
  return updatedDocument;
};

export const deactivateTab = async (tabId) => {
  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const deactivatedTab = await Tab.findByIdAndUpdate(
        { _id: tabId },
        { tabPaid: "false" },
        { returnDocument: "after", runValidators: "true", session }
      );
      if (!deactivatedTab) {
        const error = new Error("Tab not found");
        error.statusCode = 404;
        throw error;
      }

      const debtorId = deactivatedTab.debtorId;
      //calculate value of this tab
      const { totalAmount, paidAmount, amountDue } = calculateTotalsFromItems(
        deactivatedTab.items
      );

      //reduce amountdue when a tab is paid
      await updateDebtorTotals({
        debtorId,
        totalAmountDelta: totalAmount,
        paidAmountDelta: paidAmount,
        amountDueDelta: -Math.abs(amountDue),
        session,
      });

      return true;
    });
  } finally {
    await session.endSession();
  }
  return true;
};

export const deleteTab = async (tabId) => {
  const session = await mongoose.startSession();
  try {
    const deletedTab = await Tab.findByIdAndDelete(tabId, { session });

    if (!deletedTab) {
      const error = new Error("Tab not found");
      error.statusCode = 404;
      throw error;
    }

    const debtorId = deletedTab.debtorId;

    //calculate value of deleted tab
    const { totalAmount, paidAmount, amountDue } = calculateTotalsFromItems(
      deletedTab.items
    );

    //reduce every total when tab is deleted
    await updateDebtorTotals({
      debtorId,
      totalAmountDelta: -Math.abs(totalAmount),
      paidAmountDelta: -Math.abs(paidAmount),
      amountDueDelta: -Math.abs(amountDue),
    });

    return deletedTab;
  } finally {
    await session.endSession();
  }
};

export const deleteManyTabs = async (tabIds) => {
  if (tabIds.length > 10) {
    new Error("Cannot delete more than 10 tabs at once");
  }

  const session = await mongoose.startSession();
  try {
    const transactionResults = await session.withTransaction(async () => {
      const [tabsToDelete, count] = await Tab.findAndCount(
        { _id: { $in: tabIds } },
        null,
        {
          sort: { _id: 1 },
          limit: 10,
        }
      );

      if (count !== tabIds.length) {
        const error = new Error("One or more tabs not found");
        error.statusCode = 404;
        throw error;
      }

      for (const tab of tabsToDelete) {
        const { totalAmount, paidAmount, amountDue } = calculateTotalsFromItems(
          tab.items
        );
        await updateDebtorTotals({
          debtorId: tab.debtorId,
          totalAmountDelta: -Math.abs(totalAmount),
          paidAmountDelta: -Math.abs(paidAmount),
          amountDueDelta: -Math.abs(amountDue),
          session,
        });
      }

      const { deletedCount } = await Tab.deleteMany({ _id: { $in: tabIds } });
      return deletedCount;
    }, transactionOptions);

    return transactionResults;
  } finally {
    await session.endSession();
  }
};

export const addItems = async (tabId, items) => {
  const session = await mongoose.startSession();

  try {
    const updatedTab = await session.withTransaction(
      async () => {
        const tab = await Tab.findById(tabId).session(session);

        if (!tab) {
          const error = new Error("Tab not found");
          error.statusCode = 404;
          throw error;
        }

        const itemsToAdd = items.map((item) => ({
          ...item,
          _id: new mongoose.Types.ObjectId(),
        }));

        const updatedTab = await Tab.findByIdAndUpdate(
          tabId,

          {
            $push: { items: { $each: itemsToAdd } },
          },

          { returnDocument: "after", session }
        ).lean();

        if (!updatedTab) {
          const error = new Error("Error adding Items");
          error.statusCode = 404;
          throw error;
        }

        const {
          totalAmount: tabTotalAmount,
          paidAmount: tabPaidAmount,
          amountDue: tabAmountDue,
        } = calculateTotalsFromItems(updatedTab.items);

        const {
          totalAmount: totalAmountDelta,
          paidAmount: paidAmountDelta,
          amountDue: amountDueDelta,
        } = calculateTotalsFromItems(itemsToAdd);

        await updateDebtorTotals({
          debtorId: tab.debtorId,
          totalAmountDelta,
          paidAmountDelta,
          amountDueDelta,
          session,
        });

        return {
          ...updatedTab,
          tabTotalAmount,
          tabPaidAmount,
          tabAmountDue,
        };
      },
      {
        readPreference: "primary",
        readConcern: { level: "local" },
        writeConcern: { w: "majority" },
      }
    );
    return updatedTab;
  } finally {
    await session.endSession();
  }
};

export const deleteItem = async (tabId, itemId) => {
  const session = await mongoose.startSession();
  try {
    const transactionResults = await session.withTransaction(async () => {
      //remove the item and return the tab before the update
      let tabBeforeUpdate = await Tab.findOneAndUpdate(
        { _id: tabId, "items._id": itemId },

        {
          $pull: { items: { _id: itemId } },
        },

        { returnDocument: "before", session }
      ).lean();

      if (tabBeforeUpdate) {
        //put deleted item in an array
        const deletedItems = tabBeforeUpdate.items.filter((item) =>
          item._id.equals(itemId)
        );

        //get the totals for deleted item
        const { totalAmount, paidAmount, amountDue } =
          calculateTotalsFromItems(deletedItems);

        // update the totals after calculating deleted item
        await updateDebtorTotals({
          debtorId: tabBeforeUpdate.debtorId,
          totalAmountDelta: -Math.abs(totalAmount),
          paidAmountDelta: -Math.abs(paidAmount),
          amountDueDelta: -Math.abs(amountDue),
          session,
        });

        const updatedTab = {
          ...tabBeforeUpdate,
          items: tabBeforeUpdate.items.filter(
            (item) => item._id.toString() !== itemId.toString()
          ),
        };

        // calculate tab totals for updated tab
        const {
          totalAmount: tabTotalAmount,
          paidAmount: tabPaidAmount,
          amountDue: tabAmountDue,
        } = calculateTotalsFromItems(updatedTab.items);

        //deletes a tab that has no items
        const isTabEmpty = updatedTab.items.length === 0 && true;
        if (isTabEmpty) {
          await Tab.findByIdAndDelete(tabId, { session });
        }
        return {
          ...updatedTab,
          tabTotalAmount,
          tabPaidAmount,
          tabAmountDue,
        };
      }

      const tabExists = await Tab.exists({ _id: tabId }, { session });
      if (!tabExists) {
        const error = new Error("Tab not found");
        error.statusCode = 404;
        throw error;
      }

      const error = new Error("Item not found");
      error.statusCode = 404;
      throw error;
    }, transactionOptions);
    return transactionResults;
  } finally {
    await session.endSession();
  }
};

export const deleteManyItems = async (tabId, itemIds) => {
  if (itemIds.length > 10) {
    const error = new Error("Cannot delete more than 10 items at once");
    error.statusCode = 400;
    throw error;
  }

  const session = await mongoose.startSession();
  try {
    const transactionResults = await session.withTransaction(async () => {
      const tabBeforeUpdate = await Tab.findOneAndUpdate(
        { _id: tabId, "items._id": { $all: itemIds } },
        { $pull: { items: { _id: { $in: itemIds } } } },
        { returnDocument: "before", session }
      ).lean();

      if (tabBeforeUpdate) {
        const deletedItems = tabBeforeUpdate.items.filter((item) =>
          itemIds.some((id) => id.equals(item._id))
        );

        const { totalAmount, paidAmount, amountDue } =
          calculateTotalsFromItems(deletedItems);

        await updateDebtorTotals({
          debtorId: tabBeforeUpdate.debtorId,
          totalAmountDelta: -Math.abs(totalAmount),
          paidAmountDelta: -Math.abs(paidAmount),
          amountDueDelta: -Math.abs(amountDue),
          session,
        });
        // filter out items whose ids are in itemIds
        const updatedTab = {
          ...tabBeforeUpdate,
          items: tabBeforeUpdate.items.filter(
            (item) => !itemIds.some((id) => id.equals(item._id))
          ),
        };

        const {
          totalAmount: tabTotalAmount,
          paidAmount: tabPaidAmount,
          amountDue: tabAmountDue,
        } = calculateTotalsFromItems(updatedTab.items);

        const isTabEmpty = updatedTab.items.length === 0 && true;
        if (isTabEmpty) {
          await Tab.findByIdAndDelete(tabId, { session });
        }
        return {
          ...updatedTab,
          tabTotalAmount,
          tabPaidAmount,
          tabAmountDue,
        };
      }

      const tabExists = await Tab.exists({ _id: tabId }, { session });
      const error = new Error(
        tabExists ? "One or more items not found" : "Tab not found"
      );
      error.statusCode = 404;
      throw error;
    }, transactionOptions);
    return transactionResults;
  } finally {
    await session.endSession();
  }
};

export const payItems = async (tabId, itemIds, datePaid) => {
  const session = await mongoose.startSession();
  try {
    const transactionResults = await session.withTransaction(async () => {
      //update tab item to itemPaid true and insert datePaid
      const tabBeforeUpdate = await Tab.findOneAndUpdate(
        {
          _id: tabId,
          // checks if all ids in itemIds are part of the tab
          "items._id": { $all: itemIds },
        },
        {
          $set: {
            "items.$[item].itemPaid": true,
            "items.$[item].datePaid": datePaid,
          },
        },
        {
          returnDocument: "before",
          arrayFilters: [{ "item._id": { $in: itemIds } }],
          session,
        }
      ).lean();

      if (tabBeforeUpdate) {
        // create array of items where an item is in itemIds and it is not already true
        const paidItems = tabBeforeUpdate.items.filter((item) =>
          itemIds.some((id) => id.equals(item._id) && item.itemPaid !== true)
        );

        //calculate the amount due for items that were paid
        const { amountDue } = calculateTotalsFromItems(paidItems);

        const debtorId = tabBeforeUpdate.debtorId;
        // increase paid amount and reduce amount due
        await updateDebtorTotals({
          debtorId,
          totalAmountDelta: 0,
          paidAmountDelta: amountDue,
          amountDueDelta: -Math.abs(amountDue),
          session,
        });

        // tab to be sent in the response
        let updatedTab = {
          ...tabBeforeUpdate,
          items: tabBeforeUpdate.items.map((item) => {
            item = itemIds.some((id) => id.equals(item._id))
              ? { ...item, itemPaid: true, datePaid }
              : item;
            return item;
          }),
        };

        const isTabPaid =
          updatedTab.items.length > 0 &&
          updatedTab.items.every((item) => item.itemPaid === true);

        updatedTab = await Tab.findByIdAndUpdate(
          { _id: tabId },
          {
            tabPaid: isTabPaid,
          },
          { session }
        ).lean();

        // calculate tab totals
        const {
          totalAmount: tabTotalAmount,
          paidAmount: tabPaidAmount,
          amountDue: tabAmountDue,
        } = calculateTotalsFromItems(updatedTab.items);

        return {
          ...updatedTab,
          tabTotalAmount,
          tabPaidAmount,
          tabAmountDue,
        };
      }

      const tabExists = await Tab.exists({ _id: tabId }, { session });

      const error = new Error(
        tabExists ? "one or more items not found" : "Tab not found"
      );
      error.statusCode = 404;
      throw error;
    }, transactionOptions);
    return transactionResults;
  } finally {
    await session.endSession();
  }
};

export const unpayItems = async (tabId, itemIds) => {
  const session = await mongoose.startSession();
  try {
    const transactionResults = await session.withTransaction(async () => {
      const tabBeforeUpdate = await Tab.findOneAndUpdate(
        {
          _id: tabId,
          "items._id": { $all: itemIds },
        },
        {
          $set: {
            "items.$[item].itemPaid": false,
            "items.$[item].datePaid": null,
          },
        },
        {
          returnDocument: "before",
          arrayFilters: [{ "item._id": { $in: itemIds } }],
          session,
        }
      ).lean();

      if (tabBeforeUpdate) {
        const unpaidItems = tabBeforeUpdate.items.filter((item) =>
          itemIds.some((id) => id.equals(item._id) && item.itemPaid === true)
        );
        //calculate the amount due for items that were paid
        const { paidAmount } = calculateTotalsFromItems(unpaidItems);

        const debtorId = tabBeforeUpdate.debtorId;
        // increase paid amount and reduce amount due
        await updateDebtorTotals({
          debtorId,
          totalAmountDelta: 0,
          paidAmountDelta: -Math.abs(paidAmount),
          amountDueDelta: paidAmount,
          session,
        });

        // tab to be sent in the response
        let updatedTab = {
          ...tabBeforeUpdate,
          items: tabBeforeUpdate.items.map((item) => {
            item = itemIds.some((id) => id.equals(item._id))
              ? { ...item, itemPaid: false, datePaid: null }
              : item;
            return item;
          }),
        };

        const isTabPaid =
          updatedTab.items.length > 0 &&
          updatedTab.items.every((item) => item.itemPaid === true);

        updatedTab = await Tab.findByIdAndUpdate(
          { _id: tabId },
          {
            tabPaid: isTabPaid,
          },
          { session }
        ).lean();

        // calculate tab totals
        const {
          totalAmount: tabTotalAmount,
          paidAmount: tabPaidAmount,
          amountDue: tabAmountDue,
        } = calculateTotalsFromItems(updatedTab.items);

        return {
          ...updatedTab,
          tabTotalAmount,
          tabPaidAmount,
          tabAmountDue,
        };
      }

      const tabExists = await Tab.exists({ _id: tabId }, { session });

      const error = new Error(
        tabExists ? "one or more items not found" : "Tab not found"
      );
      error.statusCode = 404;
      throw error;
    }, transactionOptions);
    return transactionResults;
  } finally {
    await session.endSession();
  }
};

export const updateItem = async (tabId, itemId, body) => {
  const session = await mongoose.startSession();

  try {
    const transactionResults = await session.withTransaction(async () => {
      const updateFields = {};
      for (const [key, value] of Object.entries(body)) {
        updateFields[`items.$.${key}`] = value;
      }

      const tabBeforeUpdate = await Tab.findOneAndUpdate(
        { _id: tabId, "items._id": itemId },
        {
          $set: {
            ...updateFields,
          },
        },
        { returnDocument: "before", session }
      ).lean();

      if (tabBeforeUpdate) {
        const calculateItemTotalChange = () => {
          const itemBeforeUpdate = tabBeforeUpdate.items.find((item) =>
            item._id.equals(itemId)
          );
          const itemTotalBeforeUpdate =
            itemBeforeUpdate.itemPrice * itemBeforeUpdate.itemQuantity;

          const itemAfterUpdate = { ...itemBeforeUpdate, ...body };
          const itemTotalAfterUpdate =
            itemAfterUpdate.itemPrice * itemAfterUpdate.itemQuantity;
          const totalChange = itemTotalAfterUpdate - itemTotalBeforeUpdate;
          return totalChange;
        };

        const totalChange = calculateItemTotalChange();

        const itemToChange = tabBeforeUpdate.items.find((item) =>
          item._id.equals(itemId)
        );

        await updateDebtorTotals({
          debtorId: tabBeforeUpdate.debtorId,
          totalAmountDelta: totalChange,
          paidAmountDelta: itemToChange.itemPaid ? totalChange : 0,
          amountDueDelta: itemToChange.itemPaid ? 0 : totalChange,
          session,
        });

        const updatedTab = {
          ...tabBeforeUpdate,
          items: tabBeforeUpdate.items.map((item) =>
            item._id.equals(itemId) ? { ...item, ...body } : item
          ),
        };
        const updatedItem = updatedTab.items.find(
          (item) => item._id.toString() === itemId.toString()
        );
        return updatedItem;
      }

      const tabExists = await Tab.exists({ _id: tabId });
      const error = new Error(tabExists ? "Item not found" : "Tab not found");
      error.statusCode = 404;
      throw error;
    }, transactionOptions);
    return transactionResults;
  } finally {
    await session.endSession();
  }
};

export const countActiveTabs = async () => {
  const activeTabsCount = await Tab.countDocuments({ tabPaid: false });
  return activeTabsCount;
};
