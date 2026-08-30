const dotenv = require("dotenv");

dotenv.config();

module.exports = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || "development",

  clientUrl: process.env.CLIENT_URL || "http://localhost:3000",

  mongoUri: process.env.MONGODB_URI || "",
  redisUrl: process.env.REDIS_URL || "",

  geminiApiKey: process.env.GEMINI_API_KEY || "",
  geminiModel: process.env.GEMINI_MODEL || "gemini-2.5-flash",

  jwtSecret: process.env.JWT_SECRET || "local-demo-secret",
  jwtExpiresIn: Number(process.env.JWT_EXPIRES_IN) || 86400,

  uploadDir: process.env.UPLOAD_DIR || "uploads",

  maxFileSize:
    Number(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024,
};