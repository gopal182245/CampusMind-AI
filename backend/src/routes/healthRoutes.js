const express = require("express");

const router = express.Router();

router.get("/", (req, res) => {
  res.json({
    success: true,
    data: {
      service: "Agentflow AI",
      status: "healthy",
      langGraph: "not-installed",
      redis: process.env.REDIS_URL ? "configured" : "not-configured",
      mongodb: process.env.MONGODB_URI ? "configured" : "not-configured",
    },
  });
});

module.exports = router;
