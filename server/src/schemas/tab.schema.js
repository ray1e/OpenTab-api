import { z } from "zod";
import mongoose from "mongoose";

const items = z.object({
  itemName: z.string().min(1, { message: "Item name is required" }),
  itemPrice: z
    .number()
    .min(0, { message: "Item price must be a positive number" }),
  itemQuantity: z
    .number()
    .min(1, { message: "Item quantity must be at least 1" }),
});

const debtorIdSchema = z
  .string()
  .refine((val) => mongoose.Types.ObjectId.isValid(val), {
    message: "Invalid MongoDB ObjectId",
  })
  .transform((val) => new mongoose.Types.ObjectId(val));

// update items
export const updateItemsBodySchema = items
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

// validate body when adding item
export const addItemsBodySchema = z.object({
  items: z.array(items.strict()).min(1, "At least one item is required"),
});

//schema for tabId
export const tabIdParamsSchema = z.object({
  tabId: debtorIdSchema,
});

// schema for validating both tabId and debtId
export const tabItemParamsSchema = tabIdParamsSchema.extend({
  itemId: debtorIdSchema,
});

// validate debtorId
export const tabParamsSchema = z.object({
  debtorId: debtorIdSchema,
});

// For creating new tab where all fields are required
export const tabBodySchema = z.object({
  dateTaken: z.iso
    .datetime({ error: "Date taken is required" })
    .max(new Date()),
  items: z.array(items),
});

// For updating a tab where not all fields are required
export const tabUpdateBodySchema = tabBodySchema
  .omit({ items: true })
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

// add new tab - debtorId is required
export const tabForExistingDebtSchema = tabBodySchema.extend({
  debtorId: debtorIdSchema,
});

// create an array of tabs
export const tabsBodySchema = z.object({
  tabs: z
    .array(tabForExistingDebtSchema)
    .min(1, "At least one tab is required"),
});

// validate an array of tabs
export const tabIdsArraySchema = z.object({
  tabIds: z.array(debtorIdSchema).min(1, "At least one tab ID is required"),
});

// validate an array of items
export const itemIdsArraySchema = z.object({
  itemIds: z.array(debtorIdSchema).min(1, "At least one item ID is required"),
});

export const datePaidSchema = z.iso
  .datetime({ precision: 3, error: "Date paid is required" })
  .refine((value) => Date.parse(value) <= Date.now(), {
    error: "Date paid cannot be in the future",
  });

export const markItemsPaidBodySchema = itemIdsArraySchema.extend({
  datePaid: datePaidSchema,
});

