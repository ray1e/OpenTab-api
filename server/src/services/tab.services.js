import Tab from "../models/tab.model.js";
import mongoose from "mongoose";
import { calculateTotalsFromItems } from "../utils/calculateTabTotals.js";

export const addNewTab = async (tab) => {
  console.log("tabs", { ...tab });
  const createdTab = (await Tab.create(tab)).toObject();

  const { totalAmount, paidAmount, amountDue } = calculateTotalsFromItems(
    tab.items
  );

  return {
    ...createdTab,
    tabTotalAmount: totalAmount,
    tabPaidAmount: paidAmount,
    tabAmountDue: amountDue,
  };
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
  const tabDeactivated = await Tab.findByIdAndUpdate(
    { _id: tabId },
    { tabPaid: "false" },
    { returnDocument: "after", runValidators: "true" }
  );
  if (!tabDeactivated) {
    const error = new Error("Tab not found");
    error.statusCode = 404;
    throw error;
  }

  return true;
};

export const deleteTab = async (tabId) => {
  const deletedTab = await Tab.findByIdAndDelete(tabId);
  if (!deletedTab) {
    const error = new Error("Tab not found");
    error.statusCode = 404;
    throw error;
  }
  return deletedTab;
};

export const deleteManyTabs = async (tabIds) => {
  const [, count] = await Tab.findAndCount({ _id: { $in: tabIds } }, null, {
    sort: { _id: 1 },
    limit: 10,
  });
  if (count !== tabIds.length) {
    const error = new Error("One or more tabs not found");
    error.statusCode = 404;
    throw error;
  }

  const { deletedCount } = await Tab.deleteMany({ _id: { $in: tabIds } });
  return deletedCount;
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
          //itemPaid: item.itemPaid ?? false,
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

        const { totalAmount, paidAmount, amountDue } =
          calculateTotalsFromItems(updatedTab.items);

        return {
          ...updatedTab,
          tabTotalAmount: totalAmount,
          tabPaidAmount: paidAmount,
          tabAmountDue: amountDue,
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
  const updatedTab = await Tab.findOneAndUpdate(
    { _id: tabId, "items._id": itemId },

    {
      $pull: { items: { _id: itemId } },
    },

    { returnDocument: "after" }
  ).lean();

  //deletes a tab that has no items
  if (updatedTab) {
    const { totalAmount, paidAmount, amountDue } =
      calculateTotalsFromItems(updatedTab.items);
    const isTabEmpty = updatedTab.items.length === 0 && true;
    if (isTabEmpty) {
      await Tab.findByIdAndDelete(tabId);
    }
    return {
      ...updatedTab,
      tabTotalAmount: totalAmount,
      tabPaidAmount: paidAmount,
      tabAmountDue: amountDue,
    };
  }

  const tabExists = await Tab.exists({ _id: tabId });
  if (!tabExists) {
    const error = new Error("Tab not found");
    error.statusCode = 404;
    throw error;
  }

  const error = new Error("Item not found");
  error.statusCode = 404;
  throw error;
};

export const deleteManyItems = async (tabId, itemIds) => {
  const updatedTab = await Tab.findOneAndUpdate(
    { _id: tabId, "items._id": { $all: itemIds } },
    { $pull: { items: { _id: { $in: itemIds } } } },
    { returnDocument: "after" }
  ).lean();

  if (updatedTab) {
    const { totalAmount, paidAmount, amountDue } =
      calculateTotalsFromItems(updatedTab.items);

    const isTabEmpty = updatedTab.items.length === 0 && true;
    if (isTabEmpty) {
      await Tab.findByIdAndDelete(tabId);
    }
    return {
      ...updatedTab,
      tabTotalAmount: totalAmount,
      tabPaidAmount: paidAmount,
      tabAmountDue: amountDue,
    };
  }

  const tabExists = await Tab.exists({ _id: tabId });
  const error = new Error(
    tabExists ? "One or more items not found" : "Tab not found"
  );
  error.statusCode = 404;
  throw error;
};

export const payItems = async (tabId, itemIds, datePaid) => {
  const updatedTab = await Tab.findOneAndUpdate(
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
      returnDocument: "after",
      arrayFilters: [{ "item._id": { $in: itemIds } }],
    }
  ).lean();

  if (updatedTab) {
    const { totalAmount, paidAmount, amountDue } =
      calculateTotalsFromItems(updatedTab.items);
    return {
      ...updatedTab,
      tabTotalAmount: totalAmount,
      tabPaidAmount: paidAmount,
      tabAmountDue: amountDue,
    };
  }

  const tabExists = await Tab.exists({ _id: tabId });

  const error = new Error(
    tabExists ? "one or more items not found" : "Tab not found"
  );
  error.statusCode = 404;
  throw error;
};

export const unpayItems = async (tabId, itemIds) => {
  const updatedTab = await Tab.findOneAndUpdate(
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
      returnDocument: "after",
      arrayFilters: [{ "item._id": { $in: itemIds } }],
    }
  ).lean();

  if (updatedTab) {
    const { totalAmount, paidAmount, amountDue } =
      calculateTotalsFromItems(updatedTab.items);
    return {
      ...updatedTab,
      tabTotalAmount: totalAmount,
      tabPaidAmount: paidAmount,
      tabAmountDue: amountDue,
    };
  }

  const tabExists = await Tab.exists({ _id: tabId });

  const error = new Error(
    tabExists ? "one or more items not found" : "Tab not found"
  );
  error.statusCode = 404;
  throw error;
};

export const updateItem = async (tabId, itemId, body) => {
  const updateFields = {};
  for (const [key, value] of Object.entries(body)) {
    updateFields[`items.$.${key}`] = value;
  }
  console.log(updateFields);
  console.log(body);

  const updatedTab = await Tab.findOneAndUpdate(
    { _id: tabId, "items._id": itemId },
    {
      $set: {
        ...updateFields,
      },
    },
    { returnDocument: "after" }
  ).lean();

  if (updatedTab) {
    const updatedItem = updatedTab.items.find(
      (item) => item._id.toString() === itemId.toString()
    );
    console.log(updatedItem);
    return updatedItem;
  }
  const tabExists = Tab.exists({ _id: tabId });
  const error = new Error(tabExists ? "Item not found" : "Tab not found");
  error.statusCode = 404;
  throw error;
};

export const countActiveTabs = async () => {
  const activeTabsCount = await Tab.countDocuments({ tabPaid: false });
  return activeTabsCount;
};
