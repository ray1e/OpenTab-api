import { z } from "zod";
import { tabBodySchema, idSchema } from "./tab.schema.js";

const name = z
  .string()
  .min(1, { message: "Debtor name is required" })
  .max(50, { message: "Debtor name must be less than 50 characters" })
  .trim();
export const debtorIdSchema = z.object({ debtorId: idSchema });

const kenyanPhoneRegex = /^(?:\+254|254|0)([17]\d{8})$/;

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
      })
  )
);

export const addDebtorBodySchema = z
  .object({
    name,
    phoneNumber,
  })
  .and(tabBodySchema);

export const debtorBodySchema = z.object({
  name: z
    .string()
    .min(1, { message: "Debtor name is required" })
    .max(50, { message: "Debtor name must be less than 50 characters" })
    .trim(),
});

export const getAllDebtProfilesQuerySchema = z
  .object({
    include: z.enum(["tabs"]).optional(),
    tabPaid: z.enum(["true", "false"]).optional(),
    page: z.coerce.number().default(1),
    limit: z.coerce.number().default(10),
  })
  .refine((data) => !(data.tabPaid && data.include !== "tabs"), {
    message: "'tabPaid' filter requires 'include=tabs'",
    path: ["tabPaid"],
  })
  .strict();
