const crypto = require("crypto");
const config = require("../config/env");

function encryptValue(value) {
  if (!value) return value;
  const key = crypto.createHash("sha256").update(config.credentialEncryptionKey).digest();
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv("aes-256-cbc", key, iv);
  let encrypted = cipher.update(String(value), "utf8", "hex");
  encrypted += cipher.final("hex");
  return `${iv.toString("hex")}:${encrypted}`;
}

function decryptValue(value) {
  if (!value || !value.includes(":")) return value;
  const [ivHex, encrypted] = value.split(":");
  const key = crypto.createHash("sha256").update(config.credentialEncryptionKey).digest();
  const iv = Buffer.from(ivHex, "hex");
  const decipher = crypto.createDecipheriv("aes-256-cbc", key, iv);
  let decrypted = decipher.update(encrypted, "hex", "utf8");
  decrypted += decipher.final("utf8");
  return decrypted;
}

const demoStatus = {
  Gmail: { connected: false, mode: "demo" },
  Slack: { connected: false, mode: "demo" },
  Discord: { connected: false, mode: "demo" },
  GoogleSheets: { connected: false, mode: "demo" },
};

function getIntegrationStatus(provider) {
  const mode = process.env[`${provider.toUpperCase()}_CLIENT_ID`] || process.env[`${provider.toUpperCase()}_TOKEN`] ? "live" : "demo";
  return {
    provider,
    status: mode === "live" ? "connected" : "disconnected",
    mode,
    connected: mode === "live",
    label: mode === "live" ? "Live configuration detected" : "Demo mode",
  };
}

module.exports = {
  encryptValue,
  decryptValue,
  getIntegrationStatus,
  demoStatus,
};
