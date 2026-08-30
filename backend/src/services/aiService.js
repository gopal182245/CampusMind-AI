const { GoogleGenerativeAI } = require("@google/generative-ai");
const config = require("../config/env");

function getGeminiModel() {
  if (!config.geminiApiKey) {
    return null;
  }

  const genAI = new GoogleGenerativeAI(config.geminiApiKey);
  return genAI.getGenerativeModel({ model: config.geminiModel || "gemini-2.5-flash" });
}

async function generateWorkflowText(prompt) {
  if (config.geminiApiKey) {
    try {
      const model = getGeminiModel();
      const result = await model.generateContent(`Generate a concise workflow plan for: ${prompt}`);
      return result.response.text();
    } catch (error) {
      console.warn("Gemini workflow generation failed; falling back to deterministic builder.");
      console.warn(error.message || "Unknown Gemini generation error");
    }
  }

  return `Workflow plan for: ${prompt}`;
}

module.exports = {
  generateWorkflowText,
  getGeminiModel,
};
