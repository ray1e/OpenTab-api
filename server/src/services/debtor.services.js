import mongoose from "mongoose";
import Debtor from "../models/debtor.model.js";
import Tab from "../models/tab.model.js";
import { calculateTotalsFromItems } from "../utils/calculateTabTotals.js";

export const addDebtor = async (debtorData) => {
  const { name, dateTaken, items } = debtorData;

  const {
    amountDue: debtorAmountDue,
    paidAmount: debtorPaidAmount,
    totalAmount: debtorTotalAmount,
  } = calculateTotalsFromItems(items);

  // create session, return an instance of ClientSession which on the mongodb server,
  // tracks all operations under this session as a single transaction
  const session = await mongoose.startSession();

  const transactionOptions = {
    ReadPreference: "primary",
    ReadConcern: { level: "local" },
    WriteConcern: { w: "majority" },
  };

  try {
    //start a transaction
    const transactionResults = await session.withTransaction(async () => {
      // add debtor profile i.e name to Debtors collection
      const [debtor] = await Debtor.create(
        [{ name, debtorTotalAmount, debtorPaidAmount, debtorAmountDue }],
        { session }
      );

      if (!debtor) {
        await session.abortTransaction();
        const error = new Error("Debtor profile creation failed");
        error.statusCode = 500;
        throw error;
      }

      // add debts to tabs collection
      const [tab] = await Tab.create(
        [
          {
            dateTaken,
            items,
            debtorId: debtor._id,
          },
        ],
        { session }
      );

      const createdProfileAndTab = {
        debtor,
        tabs: {
          ...tab.toObject(),
          tabTotalAmount: debtorTotalAmount,
          tabPaidAmount: debtorPaidAmount,
          tabAmountDue: debtorAmountDue,
        },
      };
      return createdProfileAndTab;
    }, transactionOptions);
    return transactionResults;
  } finally {
    await session.endSession();
  }
};

export const getOneDebtProfile = async (debtorId) => {
  const debtor = await Debtor.findById(debtorId).select("-__v").lean();

  if (!debtor) {
    const error = new Error("Debtor profile not found");
    error.statusCode = 404;
    throw error;
  }

  let tabs = await Tab.find({ debtorId }).select("-__v").lean();

  tabs = tabs.map((tab) => {
    const {
      amountDue: tabAmountDue,
      paidAmount: tabPaidAmount,
      totalAmount: tabTotalAmount,
    } = calculateTotalsFromItems(tab.items);
    return { ...tab, tabTotalAmount, tabPaidAmount, tabAmountDue };
  });

  return { debtor, tabs };
};

export const getAllDebtProfiles = async (query) => {
  const { include, page = 1, limit = 10, tabPaid } = query;

  const tabMatchCondition = [{ $eq: ["$debtorId", "$$debtorId"] }];

  if (tabPaid !== undefined) {
    tabMatchCondition.push({ $eq: ["$tabPaid", tabPaid === "true"] });
  }

  let totalDocuments;
  let availablePages;
  let debtorProfiles;
  let hasNextPage;

  if (include === "tabs") {
    const queryResults = await Debtor.aggregate([
      {
        $lookup: {
          from: "tabs",
          let: { debtorId: "$_id" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: tabMatchCondition,
                },
              },
            },
            { $sort: { dateTaken: -1 } },
            { $project: { __v: 0 } },
          ],
          as: "tabs",
        },
      },
      {
        $addFields: {
          latestTabDate: { $max: "$tabs.dateTaken" },
        },
      },
      { $sort: { latestTabDate: -1, _id: 1 } },
      {
        $facet: {
          metadata: [{ $count: "totalDocuments" }],
          data: [
            { $skip: (page - 1) * limit },
            { $limit: limit },
            {
              $project: {
                __v: 0,
                "tabs.__v": 0,
                latestTabDate: 0,
              },
            },
          ],
        },
      },
    ]);
    totalDocuments = queryResults[0]?.metadata[0]?.totalDocuments || 0;
    availablePages = Math.ceil(totalDocuments / limit);
    debtorProfiles = queryResults[0]?.data || [];

    debtorProfiles = debtorProfiles.map((profile) => {
      const tabs = profile.tabs.map((tab) => {
        const {
          amountDue: tabAmountDue,
          paidAmount: tabPaidAmount,
          totalAmount: tabTotalAmount,
        } = calculateTotalsFromItems(tab.items);
        return { ...tab, tabTotalAmount, tabPaidAmount, tabAmountDue };
      });
      return { ...profile, tabs };
    });
    hasNextPage = availablePages > page;

    return { debtorProfiles, hasNextPage, totalDocuments, availablePages };
  } else if (!include) {
    debtorProfiles = await Debtor.find()
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .select("-__v")
      .lean();

    totalDocuments = await Debtor.countDocuments();
    availablePages = Math.ceil(totalDocuments / limit);
    hasNextPage = availablePages > page;

    return { debtorProfiles, hasNextPage, totalDocuments, availablePages };
  }
};

export const updateDebtorTotals = async ({
  debtorId,
  totalAmountDelta,
  paidAmountDelta,
  amountDueDelta,
  session,
}) => {
  await Debtor.findByIdAndUpdate(
    { _id: debtorId },
    {
      $inc: {
        debtorTotalAmount: totalAmountDelta,
        debtorPaidAmount: paidAmountDelta,
        debtorAmountDue: amountDueDelta,
      },
    },
    session ? { session } : {}
  );
};

export const getAllDebtorTabs = async ({ debtorId, page = 1 }) => {
  const debtorExists = await Debtor.exists({ _id: debtorId });
  if (!debtorExists) {
    const error = new Error("Debtor not found");
    error.statusCode = 404;
    throw error;
  }

  const limit = 10;
  let tabs = await Tab.find({ debtorId })
    .skip((page - 1) * limit)
    .limit(limit)
    .select("-__v")
    .lean();

  tabs = tabs.map((tab) => {
    const {
      totalAmount: tabTotalAmount,
      paidAmount: tabPaidAmount,
      amountDue: tabAmountDue,
    } = calculateTotalsFromItems(tab.items);
    return { ...tab, tabTotalAmount, tabPaidAmount, tabAmountDue };
  });

  if (tabs) {
    const totalTabCount = await Tab.countDocuments({ debtorId });
    const availablePages = Math.ceil(totalTabCount / limit);
    const hasNextPage = availablePages > page;
    const activeTabsCount = await Tab.countDocuments({ debtorId, tabPaid: false });
    const paidTabsCount = totalTabCount - activeTabsCount;
    return { tabs, hasNextPage, totalTabCount, activeTabsCount, paidTabsCount };
  } else {
    const error = new Error("No tabs found for this debtor");
    error.statusCode = 404;
  }
};
