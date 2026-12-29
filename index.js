import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { ConnectMongoDb } from "./utils/mongodb.js";
import URLRoutes from "./routes/urls.js";
import UserRoutes from "./routes/user.js";

dotenv.config();

const app = express();

app.set("trust proxy", true); // Enable trust proxy to get the correct protocol (http or https) when behind a reverse proxy

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.use(async (req, res, next) => {
  try {
    await ConnectMongoDb();
    next();
  } catch (error) {
    console.log("[v0] Database unavailable:", error.message);
    res.status(503).json({ ok: false, error: "Database unavailable" });
  }
});

app.use("/", URLRoutes);
app.use("/user", UserRoutes);

app.use((err, req, res, next) => {
  console.log("[v0] Unhandled request error:", err);
  if (res.headersSent) return next(err);
  res.status(500).json({ ok: false, error: "Internal Server Error" });
});

const PORT = process.env.PORT || 5050;
app.listen(PORT, () => {
  console.log(`I am working on PORT ${PORT}`);
});
