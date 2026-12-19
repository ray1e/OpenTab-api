import { Router } from "express";
import { validate } from "../middlewares/validation.middleware.js";
import {
  addDebtorBodySchema,
  getAllDebtProfilesQuerySchema,
  debtorIdSchema
} from "../schemas/debtor.schema.js";
import {
  addDebtor,
  getOneDebtProfile,
  getAllDebtProfiles,
} from "../controllers/debtor.controller.js";

const debtorsRouter = Router();

debtorsRouter.post("/", validate({ body: addDebtorBodySchema }), addDebtor);

debtorsRouter.get(
  "/:debtorId/debt-profile",
  validate({ params: debtorIdSchema }),
  getOneDebtProfile
);

debtorsRouter.get(
  "/",
  validate({ query: getAllDebtProfilesQuerySchema }),
  getAllDebtProfiles
);

export default debtorsRouter;
