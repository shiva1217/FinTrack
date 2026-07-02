import { Router } from "express";

import {
  createRecurring,
  deleteRecurring,
  listRecurring,
  toggleRecurring,
  updateRecurring,
} from "../controllers/recurringController.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { createRecurringSchema } from "../validation/recurringSchema.js";

export const recurringRouter = Router();

recurringRouter.use(requireAuth);
recurringRouter.get("/", listRecurring);
recurringRouter.post("/", validate(createRecurringSchema), createRecurring);
recurringRouter.put("/:id", updateRecurring);
recurringRouter.patch("/:id/toggle", toggleRecurring);
recurringRouter.delete("/:id", deleteRecurring);
