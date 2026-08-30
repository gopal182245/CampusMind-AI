const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");

const { extractPdfText } = require("../services/pdfService");
const { saveDocument, getDocument, clearDocument } = require("../services/documentStore");

const router = express.Router();

/* =========================
   Upload Directory
========================= */

const uploadDir = path.join(__dirname, "../../uploads");

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

/* =========================
   Multer Configuration
========================= */

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },

  filename: function (req, file, cb) {
    const safeName = file.originalname.replace(
      /[^a-zA-Z0-9.-]/g,
      "_"
    );

    cb(null, `${Date.now()}-${safeName}`);
  },
});

const upload = multer({
  storage,

  limits: {
    fileSize: 10 * 1024 * 1024,
  },

  fileFilter: function (req, file, cb) {
    if (file.mimetype === "application/pdf") {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files are allowed."));
    }
  },
});

/* =========================
   Upload PDF
========================= */

router.post("/upload", upload.single("document"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a PDF document.",
      });
    }

    console.log("PDF uploaded:", req.file.originalname);

    /* Extract PDF text */
    const pdf = await extractPdfText(req.file.path);

    console.log("PDF pages:", pdf.pages);
    console.log("Extracted characters:", pdf.text.length);

    /* Save extracted document for AI questions */
    saveDocument({
      text: pdf.text,
      filename: req.file.filename,
      originalName: req.file.originalname,
      pages: pdf.pages,
    });

    console.log("Document text saved successfully.");

    return res.status(200).json({
      success: true,
      message: "Document uploaded and text extracted successfully.",

      document: {
        originalName: req.file.originalname,
        filename: req.file.filename,
        pages: pdf.pages,
        characters: pdf.text.length,
      },
    });
  } catch (error) {
    console.error("Document processing error:", error);

    /* Delete failed upload if possible */
    if (req.file && req.file.path && fs.existsSync(req.file.path)) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (deleteError) {
        console.error("Could not delete failed upload:", deleteError);
      }
    }

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to process document.",
    });
  }
});

/* =========================
   Get Uploaded Document Info
========================= */

router.get("/", (req, res) => {
  const document = getDocument();

  if (!document.text) {
    return res.status(404).json({
      success: false,
      message: "No document has been uploaded yet.",
    });
  }

  return res.json({
    success: true,
    document: {
      originalName: document.originalName,
      filename: document.filename,
      pages: document.pages,
      characters: document.text.length,
      uploadedAt: document.uploadedAt,
    },
  });
});

/* =========================
   Clear Uploaded Document
========================= */

router.delete("/", (req, res) => {
  clearDocument();

  return res.json({
    success: true,
    message: "Uploaded document cleared successfully.",
  });
});

/* =========================
   Export
========================= */

module.exports = router;