import "dotenv/config";
import express from "express";
import cors from "cors";
import dns from "node:dns";
import { ConnectMongoDb } from "./utils/mongodb.js";
import URLRoutes from "./routes/urls.js";
import UserRoutes from "./routes/user.js";

const isVercel = Boolean(process.env.VERCEL);

// Custom DNS servers help resolve Atlas SRV records on some local networks,
// but they break DNS resolution inside Vercel functions.
if (!isVercel) {
    dns.setServers(["1.1.1.1", "8.8.8.8"]);
}

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.status(200).json({ ok: true, message: "TinyURL backend is running" });
});

app.use(async (req, res, next) => {
    try {
        await ConnectMongoDb();
        next();
    } catch (error) {
        res.status(503).json({
            ok: false,
            error: "Database connection failed",
            details: error.message,
        });
    }
});

app.use("/user", UserRoutes);
app.use("/", URLRoutes);

if (!isVercel) {
    const PORT = process.env.PORT || 5050;
    app.listen(PORT, () => {
        console.log(`I am working on PORT ${PORT}`);
    });
}

export default app;
