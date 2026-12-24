import { signJWT } from "../utils/jwt.js";
import User from "../models/user.js";
import { hashPassword, comparePassword } from "../utils/bcrypt.js";

export const loginUser = async (req, res) => {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) {
      return res.status(400).json({ error: "Username and password required" });
    }
    if (typeof username !== "string" || typeof password !== "string") {
      return res.status(400).json({ error: "Username and password must be strings" });
    }
    const user = await User.findOne({ username: username.trim() });
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: "Invalid credentials" });
    }
    const token = signJWT({ username: user.username, id: user._id });
    if (!token) {
      console.error("loginUser: JWT signing returned no token");
      return res.status(500).json({ error: "Internal Server Error" });
    }
    res.status(200).json({ token });
  } catch (err) {
    console.error("loginUser failed:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
};

export const createUser = async (req, res) => {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) {
      return res.status(400).json({ error: "Username and password required" });
    }
    if (typeof username !== "string" || typeof password !== "string") {
      return res.status(400).json({ error: "Username and password must be strings" });
    }
    const cleanUsername = username.trim();
    if (!cleanUsername) {
      return res.status(400).json({ error: "Username and password required" });
    }
    const existingUser = await User.findOne({ username: cleanUsername });
    if (existingUser) {
      return res.status(409).json({ error: "Username already exists" });
    }
    const encryptedPassword = await hashPassword(password);
    const newUser = new User({ username: cleanUsername, password: encryptedPassword });
    await newUser.save();
    res.status(201).json({ message: "User created successfully" });
  } catch (err) {
    // Mongo duplicate key error, e.g. two requests racing on the same username.
    if (err && err.code === 11000) {
      return res.status(409).json({ error: "Username already exists" });
    }
    console.error("createUser failed:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
};
