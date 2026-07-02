import dotenv from "dotenv";

dotenv.config();

const requiredVariables = ["MONGODB_URI", "JWT_SECRET"];

for (const variableName of requiredVariables) {
  if (!process.env[variableName]) {
    throw new Error(`Missing required environment variable: ${variableName}`);
  }
}

export const env = {
  port: process.env.PORT || "4000",
  mongoUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  clientOrigin: process.env.CLIENT_ORIGIN || "http://localhost:3000",
  reportsDbPath: process.env.REPORTS_DB_PATH || "./data/reports.db",
  pythonServiceUrl: process.env.PYTHON_SERVICE_URL || "http://localhost:5001",
  pythonServiceApiKey: process.env.PYTHON_SERVICE_API_KEY || "",
  smtpHost: process.env.SMTP_HOST || "",
  smtpPort: process.env.SMTP_PORT || "587",
  smtpUser: process.env.SMTP_USER || "",
  smtpPass: process.env.SMTP_PASS || "",
  mailDriver: process.env.MAIL_DRIVER || "log",
  appUrl: process.env.APP_URL || "http://localhost:3000",
};
