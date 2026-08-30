const fs = require("fs");
const { PDFParse } = require("pdf-parse");

async function extractPdfText(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error("PDF file not found");
  }

  const fileBuffer = fs.readFileSync(filePath);

  const parser = new PDFParse({
    data: fileBuffer,
  });

  try {
    const result = await parser.getText();

    const text = (result.text || "").trim();

    if (!text) {
      throw new Error(
        "No readable text found in PDF. The PDF may contain scanned images instead of selectable text."
      );
    }

    console.log("\n===== PDF EXTRACTION PREVIEW =====");
    console.log(text.substring(0, 3000));
    console.log("===== END PDF PREVIEW =====\n");

    return {
      text,
      pages: result.total || 0,
    };
  } finally {
    await parser.destroy();
  }
}

module.exports = {
  extractPdfText,
};