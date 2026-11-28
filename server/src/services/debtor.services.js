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
  const session = await mongoose.startSession();

  const transactionOptions = {
    ReadPreference: "primary",
    ReadConcern: { level: "local" },
    WriteConcern: { w: "majority" },
  };

  try {
    const transactionResults = await session.withTransaction(async () => {
      const debtor = await Debtor.findById(debtorId)
        .session(session)
        .select("-__v")
        .lean();

      if (!debtor) {
        const error = new Error("Debtor profile not found");
        error.statusCode = 404;
        throw error;
      }

      let tabs = await Tab.find({ debtorId })
        .select("-__v")
        .lean()
        .session(session);

      tabs = tabs.map((tab) => {
        const {
          amountDue: tabAmountDue,
          paidAmount: tabPaidAmount,
          totalAmount: tabTotalAmount,
        } = calculateTotalsFromItems(tab.items);
        return { ...tab, tabTotalAmount, tabPaidAmount, tabAmountDue };
      });
      return { debtor, tabs };
    }, transactionOptions);
    return transactionResults;
  } finally {
    await session.endSession();
  }
};

export const getAllDebtProfiles = async (query) => {
  const { include, page = 1, limit = 10, tabPaid } = query;
  const allDebtors = await Debtor.find().select("-__v").lean();

  const tabMatchCondition = [{ $eq: ["$debtorId", "$$debtorId"] }];

  if (tabPaid !== undefined) {
    tabMatchCondition.push({ $eq: ["$tabPaid", tabPaid === "true"] });
  }

  const queryResults =
    include === "tabs"
      ? await Debtor.aggregate([
          {
            $lookup: {
              from: "tabs",
              let: { debtorId: "$_id" },
              // applies tabPaid filter
              pipeline: [
                {
                  $match: {
                    $expr: {
                      $and: tabMatchCondition,
                    },
                  },
                },
                // sort tabs starting with most recent tabs added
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
          // sort the debts in descending order starting with the debt with most recent added tab
          { $sort: { latestTabDate: -1, _id: 1 } },
          //facet executes parallel pipelines, in this case it
          //counts documents while doing pagination at the same time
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
        ])
      : allDebtors;

  const totalDocuments = queryResults[0]?.metadata[0]?.totalDocuments || 0;
  const availablePages = Math.ceil(totalDocuments / limit);
  let debtorProfiles = queryResults[0]?.data || [];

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

  const hasNextPage = availablePages > page;

  return { debtorProfiles, hasNextPage, totalDocuments, availablePages };
};

export const updateDebtorTotals = async ({
  debtorId,
  totalAmountDelta,
  paidAmountDelta,
  amountDueDelta,
}) => {
  const session = await mongoose.startSession();
  const transactionOptions = {
    ReadPreference: "primary",
    ReadConcern: { level: "local" },
    WriteConcern: { w: "majority" },
  };

  await session.withTransaction(async () => {
    await Debtor.findByIdAndUpdate(
      { _id: debtorId },
      {
        $inc: {
          debtorTotalAmount: totalAmountDelta,
          debtorPaidAmount: paidAmountDelta,
          debtorAmountDue: amountDueDelta,
        },
      },
      { session }
    );
  }, transactionOptions);
};
