const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");
const config = require("../config/env");
const { state, makeId } = require("./memoryStore");

function isMongoReady() {
  return mongoose.connection && mongoose.connection.readyState === 1;
}

function createUserToken(user) {
  const id = user._id ? user._id.toString() : user.id;
  return jwt.sign({ id, email: user.email, role: user.role }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });
}

function sanitizeUser(user) {
  const userObj = user.toObject ? user.toObject() : user;
  const { passwordHash, ...safeUser } = userObj;
  return {
    id: safeUser._id,
    name: safeUser.name,
    email: safeUser.email,
    role: safeUser.role || "operator",
    createdAt: safeUser.createdAt,
  };
}

async function registerUser({ name, email, password, role = "operator" }) {
  if (!name || !email || !password) {
    throw Object.assign(new Error("Name, email and password are required."), { code: "VALIDATION_ERROR", statusCode: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw Object.assign(new Error("Please provide a valid email address."), { code: "VALIDATION_ERROR", statusCode: 400 });
  }
  if (password.length < 8) {
    throw Object.assign(new Error("Password must be at least 8 characters long."), { code: "VALIDATION_ERROR", statusCode: 400 });
  }
  if (!["operator", "admin"].includes(role)) {
    throw Object.assign(new Error("Invalid role selected."), { code: "VALIDATION_ERROR", statusCode: 400 });
  }

  if (isMongoReady()) {
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      throw Object.assign(new Error("A user with this email already exists."), { code: "USER_EXISTS", statusCode: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email: email.toLowerCase(), passwordHash, role });
    const token = createUserToken(user);
    return { user: sanitizeUser(user), token };
  }

  const existing = state.users.find((item) => item.email === email.toLowerCase());
  if (existing) {
    throw Object.assign(new Error("A user with this email already exists."), { code: "USER_EXISTS", statusCode: 409 });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = {
    _id: makeId("user"),
    name,
    email: email.toLowerCase(),
    passwordHash,
    role,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  state.users.push(user);
  const token = createUserToken(user);
  return { user: sanitizeUser(user), token };
}

async function loginUser({ email, password }) {
  if (!email || !password) {
    throw Object.assign(new Error("Email and password are required."), { code: "VALIDATION_ERROR", statusCode: 400 });
  }

  if (isMongoReady()) {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      throw Object.assign(new Error("Invalid email or password."), { code: "INVALID_CREDENTIALS", statusCode: 401 });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      throw Object.assign(new Error("Invalid email or password."), { code: "INVALID_CREDENTIALS", statusCode: 401 });
    }

    const token = createUserToken(user);
    return { user: sanitizeUser(user), token };
  }

  const user = state.users.find((item) => item.email === email.toLowerCase());
  if (!user) {
    throw Object.assign(new Error("Invalid email or password."), { code: "INVALID_CREDENTIALS", statusCode: 401 });
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    throw Object.assign(new Error("Invalid email or password."), { code: "INVALID_CREDENTIALS", statusCode: 401 });
  }

  const token = createUserToken(user);
  return { user: sanitizeUser(user), token };
}

async function getUserById(id) {
  if (isMongoReady()) {
    const user = await User.findById(id).select("-passwordHash");
    return user;
  }

  const user = state.users.find((item) => item._id.toString() === id.toString());
  if (!user) return null;
  const { passwordHash, ...safeUser } = user;
  return { ...safeUser, id: safeUser._id };
}

module.exports = {
  registerUser,
  loginUser,
  getUserById,
};
