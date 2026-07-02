import { Router } from "express";

import {
  createExpense,
  deleteExpense,
  listExpenses,
  updateExpense,
} from "../controllers/expenseController.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { createExpenseSchema, updateExpenseSchema } from "../validation/expenseSchema.js";

export const expenseRouter = Router();

expenseRouter.use(requireAuth);
expenseRouter.get("/", listExpenses);
expenseRouter.post("/", validate(createExpenseSchema), createExpense);
expenseRouter.put("/:id", validate(updateExpenseSchema), updateExpense);
expenseRouter.delete("/:id", deleteExpense);
