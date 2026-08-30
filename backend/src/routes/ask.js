const express = require("express");
const { askGemini } = require("../services/geminiService");

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { question } = req.body;

    if (!question || !question.trim()) {
      return res.status(400).json({
        success: false,
        message: "Question is required",
      });
    }

    const answer = await askGemini(question);

    res.json({
      success: true,
      question,
      answer,
    });
  } catch (error) {
    console.error("Ask CampusMind error:");
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to generate an answer",
    });
  }
});

module.exports = router;