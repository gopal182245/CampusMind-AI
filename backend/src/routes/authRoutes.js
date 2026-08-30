const express = require("express");
const { body } = require("express-validator");
const { registerUser, loginUser, getUserById } = require("../services/authService");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.post(
  "/register",
  [
    body("name").trim().isLength({ min: 2 }).withMessage("Name must be at least 2 characters."),
    body("email").isEmail().withMessage("Please provide a valid email."),
    body("password").isLength({ min: 8 }).withMessage("Password must be at least 8 characters."),
  ],
  async (req, res, next) => {
    try {
      const result = await registerUser(req.body);
      res.status(201).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }
);

router.post(
  "/login",
  [
    body("email").isEmail().withMessage("Please provide a valid email."),
    body("password").notEmpty().withMessage("Password is required."),
  ],
  async (req, res, next) => {
    try {
      const result = await loginUser(req.body);
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }
);

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const user = await getUserById(req.user.id);
    res.json({ success: true, data: { user } });
  } catch (error) {
    next(error);
  }
});

router.post("/logout", requireAuth, (req, res) => {
  res.json({ success: true, data: { message: "Logged out successfully." } });
});

module.exports = router;
