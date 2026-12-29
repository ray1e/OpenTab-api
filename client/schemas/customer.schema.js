import { z } from "zod";

const kenyanPhoneRegex = /^(?:\+254|254|0)([17]\d{8})$/;

const name = z
  .string()
  .min(1, { message: "Name is required" })
  .max(100, { message: "Name cannot exceed 100 characters" });

const phoneNumber = z.preprocess(
  //first convert the value to null if empty
  (value) => (value === "" || value == null ? null : value),
  z.nullable(
    z
      .string()
      .trim()
      .exactOptional()

      //remove blank spaces and dashes
      .transform((val) => val.replace(/[\s-]/g, ""))
      //ensure it matches a kenyan phone number
      .refine((val) => kenyanPhoneRegex.test(val), "Invalid phone number")
      // normalize phone number to +254... format
      .transform((val) => {
        if (val.startsWith("0")) return `+254${val.slice(1)}`;
        if (val.startsWith("254")) return `+${val}`;
        return val;
      }),
  ),
);

const idSchema = z.string().regex(/^[a-f\d]{24}$/i, "Invalid MongoDB ObjectId");

const itemName = z
  .string()
  .min(1, { message: "Item name is required" })
  .max(100, { message: "Item name cannot exceed 100 characters" });

const itemPrice = z.coerce
  .number()
  .min(1, { message: "Item price must be greater than 0" });

const itemQuantity = z.coerce
  .number()
  .min(1, { message: "Item quantity must be greater than 0" });

const dateTaken = z.iso.datetime(1, { message: "Date taken is required" });

export const addItemSchema = z.object({ itemName, itemPrice, itemQuantity });

export const addNewCustomerSchema = z.object({
  name,
  phoneNumber,
  dateTaken,
  items: z.array(addItemSchema).min(1, "Add at least one item"),
});

export const addNewDebtSchema = z.object({
  dateTaken,
  items: z.array(addItemSchema).min(1, "Add at least one item"),
});

export const updateItemSchema = z.object({
  itemName,
  itemPrice,
  itemQuantity,
});

export const payItemsSchema = z.object({
  itemIds: z.array(idSchema).min(1, "At least one item ID is required"),
  datePaid: dateTaken,
});

export const unpayItemsSchema = z.object({
  itemIds: z.array(idSchema).min(1, "At least one item ID is required"),
});
