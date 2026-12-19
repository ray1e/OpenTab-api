import { Router } from "express";
import {
  addNewTab,
  deactivateTab,
  deleteTab,
  deleteManyTabs,
  addItems,
  deleteItem,
  deleteManyItems,
  payItems,
  unpayItems,
  updateItem,
  countActiveTabs,
  getAllDebtorTabs,
} from "../controllers/tab.controller.js";
import { validate } from "../middlewares/validation.middleware.js";
import {
  tabIdSchema,
  deleteItemSchema,
  updateItemParamsSchema,
  deleteMultipleTabsBodySchema,
  addItemsBodySchema,
  deleteMultipleItemsBodySchema,
  unPayItemsBodySchema,
  payItemsBodySchema,
  updateItemsBodySchema,
  addNewTabBodySchema,
} from "../schemas/tab.schema.js";

const tabsRouter = Router();

// add a tab
tabsRouter.post("/", validate({ body: addNewTabBodySchema }), addNewTab);

//mark a tab as paid
tabsRouter.patch(
  "/:tabId/pay",
  validate({ params: tabIdSchema }),
  deactivateTab
);

// delete a tab
tabsRouter.delete("/:tabId", validate({ params: tabIdSchema }), deleteTab);

// delete many tabs
tabsRouter.post(
  "/bulk-delete",
  validate({ body: deleteMultipleTabsBodySchema }),
  deleteManyTabs
);

//add items
tabsRouter.post(
  "/:tabId/items",
  validate({ body: addItemsBodySchema, params: tabIdSchema }),
  addItems
);

//delete one item
tabsRouter.delete(
  "/:tabId/items/:itemId",
  validate({ params: deleteItemSchema }),
  deleteItem
);

//delete multiple items
tabsRouter.post(
  "/:tabId/items/bulk-delete",
  validate({ body: deleteMultipleItemsBodySchema, params: tabIdSchema }),
  deleteManyItems
);

//mark item(s) as paid
tabsRouter.post(
  "/:tabId/items/pay",
  validate({ params: tabIdSchema, body: payItemsBodySchema }),
  payItems
);

//mark item(s) as unpaid
tabsRouter.post(
  "/:tabId/items/un-pay",
  validate({ params: tabIdSchema, body: unPayItemsBodySchema }),
  unpayItems
);

//update item details
tabsRouter.patch(
  "/:tabId/items/:itemId",
  validate({ params: updateItemParamsSchema, body: updateItemsBodySchema }),
  updateItem
);

// count active tabs
tabsRouter.get("/unpaid-debts", countActiveTabs);

// add route to change datePaid

//get all tabs belonging to a debtor
tabsRouter.get("/:debtorId", getAllDebtorTabs);

export default tabsRouter;
