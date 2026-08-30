const { askGemini } = require("../services/geminiService");
const { getDocument } = require("../services/documentStore");

async function askQuestion(req, res) {
  try {
    const { question } = req.body;

    /* Validate question */
    if (!question || typeof question !== "string") {
      return res.status(400).json({
        success: false,
        message: "Please provide a question.",
      });
    }

    const cleanQuestion = question.trim();

    if (!cleanQuestion) {
      return res.status(400).json({
        success: false,
        message: "Question cannot be empty.",
      });
    }

    /* Get uploaded document */
    const document = getDocument();

    if (!document.text) {
      return res.status(400).json({
        success: false,
        question: cleanQuestion,
        answer:
          "Please upload a college PDF document first. I can only answer questions using the uploaded college document.",
        source: null,
      });
    }

    console.log("Question received:", cleanQuestion);
    console.log(
      "Using document:",
      document.originalName,
      `(${document.text.length} characters)`
    );

    /* Ask Gemini using uploaded document */
    const answer = await askGemini(
      cleanQuestion,
      document.text
    );

    return res.status(200).json({
      success: true,
      question: cleanQuestion,
      answer: answer,

      source: {
        document: document.originalName,
        pages: document.pages,
        characters: document.text.length,
      },
    });
  } catch (error) {
    console.error("Ask controller error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to process your question.",
      error: error.message,
    });
  }
}

module.exports = askQuestion;