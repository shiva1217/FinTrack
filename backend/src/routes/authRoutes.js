import { Router } from "express";

import {
  changeEmail,
  changePassword,
  deleteAccount,
  forgotPassword,
  getCurrentUser,
  resetPassword,
  signIn,
  signUp,
  updateProfile,
} from "../controllers/authController.js";
import { requireAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import {
  changeEmailSchema,
  changePasswordSchema,
  deleteAccountSchema,
  signInSchema,
  signUpSchema,
  updateProfileSchema,
} from "../validation/authSchema.js";

export const authRouter = Router();

authRouter.post("/signup", validate(signUpSchema), signUp);
authRouter.post("/login", validate(signInSchema), signIn);
authRouter.get("/me", requireAuth, getCurrentUser);
authRouter.patch("/profile", requireAuth, validate(updateProfileSchema), updateProfile);
authRouter.patch("/email", requireAuth, validate(changeEmailSchema), changeEmail);
authRouter.patch("/password", requireAuth, validate(changePasswordSchema), changePassword);
authRouter.delete("/me", requireAuth, validate(deleteAccountSchema), deleteAccount);
authRouter.post("/forgot-password", forgotPassword);
authRouter.post("/reset-password", resetPassword);
