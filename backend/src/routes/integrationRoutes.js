const express = require("express");
const { requireAuth } = require("../middleware/auth");
const { getIntegrationStatus, encryptValue, decryptValue } = require("../services/integrationService");

const router = express.Router();

router.get("/status", requireAuth, (req, res) => {
  const status = ["Gmail", "Slack", "Discord", "Google Sheets"].map((provider) => getIntegrationStatus(provider));
  res.json({ success: true, data: status });
});

router.post("/:provider/connect", requireAuth, (req, res) => {
  const provider = req.params.provider;
  const status = getIntegrationStatus(provider);
  res.json({ success: true, data: { provider, ...status, configured: false, demo: true, message: "Demo mode active; no real OAuth is configured." } });
});

router.post("/:provider/disconnect", requireAuth, (req, res) => {
  const provider = req.params.provider;
  res.json({ success: true, data: { provider, status: "disconnected", mode: "demo" } });
});

router.get("/:provider/oauth/start", requireAuth, (req, res) => {
  res.json({ success: true, data: { provider: req.params.provider, url: "", mode: "demo", message: "OAuth is not configured in local demo mode." } });
});

router.get("/:provider/oauth/callback", requireAuth, (req, res) => {
  res.json({ success: false, error: { code: "OAUTH_NOT_CONFIGURED", message: "OAuth credentials are not configured for this provider in this environment." } });
});

module.exports = { encryptValue, decryptValue, router };
