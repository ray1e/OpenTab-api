import mongoose from "mongoose";
import { z } from "zod";

const itemName = z.string().min(1, { message: "Item name is required" });
const itemPrice = z
  .number()
  .min(0, { message: "Item price must be a positive number" });
const itemQuantity = z
  .number()
  .min(1, { message: "Item quantity must be at least 1" });

export const idSchema = z
  .string()
  .refine((val) => mongoose.Types.ObjectId.isValid(val), {
    message: "Invalid MongoDB ObjectId",
  })
  .transform((val) => new mongoose.Types.ObjectId(val));

export const datePaidSchema = z.iso
  .datetime({ precision: 3, error: "Date paid is required" })
  .refine((value) => Date.parse(value) <= Date.now(), {
    error: "Date paid cannot be in the future",
  });

const items = z.object({
  itemName,
  itemPrice,
  itemQuantity,
});

// For creating new tab where all fields are required
export const tabBodySchema = z.object({
  dateTaken: z.iso
    .datetime({ error: "Date taken is required" })
    .max(new Date()),
  items: z.array(items),
});

// add new tab to a debtor - debtorId is required
export const addNewTabBodySchema = tabBodySchema.extend({
  debtorId: idSchema,
});

//schema for tabId
export const tabIdSchema = z.object({
  tabId: idSchema,
});

export const deleteItemSchema = z.object({
  tabId: idSchema,
  itemId: idSchema,
});

export const updateItemParamsSchema = z.object({
  tabId: idSchema,
  itemId: idSchema,
});

export const deleteMultipleTabsBodySchema = z.object({
  tabIds: z.array(idSchema).min(1, "At least one tab ID is required"),
});

// validate body when adding items
export const addItemsBodySchema = z.object({
  items: z.array(items.strict()).min(1, "At least one item is required"),
});

// validate an array of items
export const deleteMultipleItemsBodySchema = z.object({
  itemIds: z.array(idSchema).min(1, "At least one item ID is required"),
});

export const unPayItemsBodySchema = z.object({
  itemIds: z.array(idSchema).min(1, "At least one item ID is required"),
});

export const payItemsBodySchema = z.object({
  itemIds: z.array(idSchema).min(1, "At least one item ID is required"),
  datePaid: datePaidSchema,
});

// update items
export const updateItemsBodySchema = items
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });
