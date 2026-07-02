import { env } from "../config/env.js";

export async function sendPasswordResetEmail(email, resetLink) {
  if (env.mailDriver === "log") {
    console.log("========================================");
    console.log(`Password reset for: ${email}`);
    console.log(`Reset link: ${resetLink}`);
    console.log("========================================");
    return { sent: true, method: "log" };
  }

  if (!env.smtpHost || !env.smtpUser || !env.smtpPass) {
    console.log("SMTP not configured. Falling back to log mode.");
    console.log(`Password reset for: ${email}`);
    console.log(`Reset link: ${resetLink}`);
    return { sent: true, method: "log" };
  }

  try {
    const nodemailer = await import("nodemailer");
    const transporter = nodemailer.default.createTransport({
      host: env.smtpHost,
      port: Number(env.smtpPort),
      secure: Number(env.smtpPort) === 465,
      auth: { user: env.smtpUser, pass: env.smtpPass },
    });

    await transporter.sendMail({
      from: env.smtpUser,
      to: email,
      subject: "FinTrack - Password Reset",
      html: `<p>Click <a href="${resetLink}">here</a> to reset your password. This link expires in 1 hour.</p>`,
    });

    return { sent: true, method: "smtp" };
  } catch (error) {
    console.error("Failed to send email via SMTP:", error.message);
    console.log(`Fallback: reset link for ${email}: ${resetLink}`);
    return { sent: true, method: "fallback" };
  }
}
