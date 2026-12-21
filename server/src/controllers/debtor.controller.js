import {
  addDebtor as addDebtorService,
  getOneDebtProfile as getOneDebtProfileService,
  getAllDebtProfiles as getAllDebtProfilesService,
  getAllDebtorTabs as getAllDebtorTabsService,
} from "../services/debtor.services.js";

export const addDebtor = async (req, res, next) => {
  try {
    const debtorData = req.body;
    const createdDebtProfile = await addDebtorService(debtorData);
    res.status(201).json({
      success: true,
      message: "Debt profile created successfully",
      data: createdDebtProfile,
    });
  } catch (error) {
    next(error);
  }
};

export const getOneDebtProfile = async (req, res, next) => {
  try {
    const { debtorId } = req.params;
    const debtProfile = await getOneDebtProfileService(debtorId);
    if (!debtProfile) {
      const error = new Error("Debt profile not found");
      error.statusCode = 404;
      throw error;
    }
    res.status(200).json({
      success: true,
      message: "Debt profile retrieved successfully",
      data: debtProfile,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllDebtProfiles = async (req, res, next) => {
  try {
    const query = res.locals.validatedQuery;
    const { debtorProfiles, hasNextPage, availablePages, totalDocuments } =
      await getAllDebtProfilesService(query);
    if (!debtorProfiles) {
      const error = new Error("Debt profiles not found");
      error.statusCode = 404;
      throw error;
    }

    res.status(200).json({
      success: true,
      message: "Debt profiles retrieved successfully",
      data: {
        debtorCount: totalDocuments,
        debtorProfiles,
        pagination: { hasNextPage, availablePages },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getAllDebtorTabs = async (req, res, next) => {
  try {
    const { debtorId } = req.params;
    const { page } = req.query;
    const allDebtorTabs = await getAllDebtorTabsService({ page, debtorId });

    res.status(200).json({
      success: true,
      message: "Debtor tabs fetched successfully",
      data: allDebtorTabs,
    });
  } catch (error) {
    next(error);
  }
};
