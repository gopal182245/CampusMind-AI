let uploadedDocument = {
  text: "",
  filename: "",
  originalName: "",
  pages: 0,
  uploadedAt: null,
};

function saveDocument(document) {
  uploadedDocument = {
    text: document.text || "",
    filename: document.filename || "",
    originalName: document.originalName || "",
    pages: document.pages || 0,
    uploadedAt: new Date(),
  };
}

function getDocument() {
  return uploadedDocument;
}

function clearDocument() {
  uploadedDocument = {
    text: "",
    filename: "",
    originalName: "",
    pages: 0,
    uploadedAt: null,
  };
}

module.exports = {
  saveDocument,
  getDocument,
  clearDocument,
};