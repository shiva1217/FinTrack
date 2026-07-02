import { Router } from "express";

import { exportCsv } from "../controllers/exportController.js";
import { requireAuth } from "../middleware/auth.js";

export const exportRouter = Router();

exportRouter.use(requireAuth);
exportRouter.get("/csv", exportCsv);
