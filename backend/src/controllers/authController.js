import bcrypt from "bcryptjs";
import crypto from "node:crypto";

import {
  createUser,
  deleteUserAccount,
  findUserByEmail,
  findUserByUsername,
  updateUser,
} from "../data/dataAccess.js";
import { createAuthToken } from "../utils/tokens.js";
import { env } from "../config/env.js";
import { sendPasswordResetEmail } from "../services/emailService.js";
import { User } from "../models/User.js";

function sanitizeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name || "",
    username: user.username || "",
    phone: user.phone || "",
    profilePicture: user.profilePicture || "",
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export async function signUp(request, response) {
  const { email, password } = request.validatedBody;
  const normalizedEmail = email.toLowerCase().trim();

  const existingUser = await findUserByEmail(normalizedEmail);
  if (existingUser) {
    return response.status(409).json({ message: "An account with this email already exists." });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await createUser({ email: normalizedEmail, passwordHash });
  const token = createAuthToken(user._id.toString());

  return response.status(201).json({
    message: "Account created successfully.",
    token,
    user: sanitizeUser(user),
  });
}

export async function signIn(request, response) {
  const { email, password } = request.validatedBody;
  const normalizedEmail = email.toLowerCase().trim();

  const user = await findUserByEmail(normalizedEmail);
  if (!user) {
    return response.status(401).json({ message: "Invalid email or password." });
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) {
    return response.status(401).json({ message: "Invalid email or password." });
  }

  const token = createAuthToken(user._id.toString());
  return response.json({
    message: "Signed in successfully.",
    token,
    user: sanitizeUser(user),
  });
}

export async function getCurrentUser(request, response) {
  return response.json({ user: sanitizeUser(request.user) });
}

export async function updateProfile(request, response) {
  const { name, username, phone, profilePicture } = request.validatedBody;

  if (username) {
    const existingUser = await findUserByUsername(username);
    if (existingUser && existingUser._id.toString() !== request.user._id.toString()) {
      return response.status(409).json({ message: "This username is already taken." });
    }
  }

  const updates = { name, phone, profilePicture };
  if (username) {
    updates.username = username;
  } else {
    updates.username = undefined;
  }

  const updatedUser = await updateUser({ userId: request.user._id, updates });
  return response.json({
    message: "Profile updated successfully.",
    user: sanitizeUser(updatedUser),
  });
}

export async function changeEmail(request, response) {
  const { email, password } = request.validatedBody;

  const passwordMatches = await bcrypt.compare(password, request.user.passwordHash);
  if (!passwordMatches) {
    return response.status(401).json({ message: "Current password is incorrect." });
  }

  const existingUser = await findUserByEmail(email);
  if (existingUser && existingUser._id.toString() !== request.user._id.toString()) {
    return response.status(409).json({ message: "An account with this email already exists." });
  }

  const updatedUser = await updateUser({ userId: request.user._id, updates: { email } });
  return response.json({
    message: "Email updated successfully.",
    user: sanitizeUser(updatedUser),
  });
}

export async function changePassword(request, response) {
  const { currentPassword, nextPassword } = request.validatedBody;

  const passwordMatches = await bcrypt.compare(currentPassword, request.user.passwordHash);
  if (!passwordMatches) {
    return response.status(401).json({ message: "Current password is incorrect." });
  }

  const passwordHash = await bcrypt.hash(nextPassword, 10);
  await updateUser({ userId: request.user._id, updates: { passwordHash } });
  return response.json({ message: "Password updated successfully." });
}

export async function deleteAccount(request, response) {
  const { password } = request.validatedBody;

  const passwordMatches = await bcrypt.compare(password, request.user.passwordHash);
  if (!passwordMatches) {
    return response.status(401).json({ message: "Current password is incorrect." });
  }

  await deleteUserAccount({ userId: request.user._id });
  return response.json({ message: "Account deleted successfully." });
}

export async function forgotPassword(request, response) {
  const email = request.body.email?.trim().toLowerCase();
  if (!email) {
    return response.status(400).json({ message: "Email is required." });
  }

  const user = await findUserByEmail(email);
  if (!user) {
    return response.json({ message: "If the email exists, a reset link has been sent." });
  }

  const resetToken = crypto.randomBytes(32).toString("hex");
  const resetTokenHash = await bcrypt.hash(resetToken, 6);
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);

  await User.findByIdAndUpdate(user._id, {
    resetTokenHash,
    resetTokenExpires: expiresAt,
  });

  const resetLink = `${env.appUrl}/reset-password?token=${resetToken}&email=${encodeURIComponent(email)}`;
  await sendPasswordResetEmail(email, resetLink);

  return response.json({ message: "If the email exists, a reset link has been sent." });
}

export async function resetPassword(request, response) {
  const { token, email, password } = request.body;

  if (!token || !email || !password) {
    return response.status(400).json({ message: "Token, email, and new password are required." });
  }

  if (password.length < 6) {
    return response.status(400).json({ message: "Password must be at least 6 characters long." });
  }

  const user = await User.findOne({
    email: email.toLowerCase(),
    resetTokenExpires: { $gt: new Date() },
  });

  if (!user || !user.resetTokenHash) {
    return response.status(400).json({ message: "Invalid or expired reset token." });
  }

  const tokenMatches = await bcrypt.compare(token, user.resetTokenHash);
  if (!tokenMatches) {
    return response.status(400).json({ message: "Invalid or expired reset token." });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  user.passwordHash = passwordHash;
  user.resetTokenHash = undefined;
  user.resetTokenExpires = undefined;
  await user.save();

  return response.json({ message: "Password reset successfully. You can now sign in." });
}
