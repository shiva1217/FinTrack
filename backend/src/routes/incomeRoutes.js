import { Router } from "express";

import {
  createIncome,
  deleteIncome,
  listIncomes,
  updateIncome,
} from "../controllers/incomeController.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { createIncomeSchema, updateIncomeSchema } from "../validation/incomeSchema.js";

export const incomeRouter = Router();

incomeRouter.use(requireAuth);
incomeRouter.get("/", listIncomes);
incomeRouter.post("/", validate(createIncomeSchema), createIncome);
incomeRouter.put("/:id", validate(updateIncomeSchema), updateIncome);
incomeRouter.delete("/:id", deleteIncome);
