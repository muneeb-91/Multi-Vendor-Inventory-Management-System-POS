import { joi } from "../config/joi.js";

export const createPurchaseSchema = joi.object({
  supplierId: joi.string().required(),
  items: joi
    .array()
    .items(
      joi.object({
        productId: joi.string().required(),
        quantity: joi.number().integer().min(1).required(),
        unitCost: joi.number().min(0),
      }),
    )
    .min(1)
    .required(),
  notes: joi.string().trim().allow(""),
  purchaseDate: joi.date(),
});
