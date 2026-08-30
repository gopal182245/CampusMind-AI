const express = require("express");
const router = express.Router();

const askQuestion = require("../controllers/ask");

router.post("/", askQuestion);

module.exports = router;
