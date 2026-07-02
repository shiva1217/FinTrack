import { Router } from "express";

import {
  deleteBudget,
  listBudgets,
  upsertBudget,
} from "../controllers/budgetController.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { upsertBudgetSchema } from "../validation/budgetSchema.js";

export const budgetRouter = Router();

budgetRouter.use(requireAuth);
budgetRouter.get("/", listBudgets);
budgetRouter.post("/", validate(upsertBudgetSchema), upsertBudget);
budgetRouter.delete("/:category", deleteBudget);
