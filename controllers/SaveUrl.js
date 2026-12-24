import { URLs } from "../models/url.js";
import { generateShortId } from "../utils/Keys.js";

const getBaseUrl = (req) => {
    if (process.env.BASE_URL) {
        return process.env.BASE_URL.replace(/\/+$/, "");
    }
    const protocol = req.headers["x-forwarded-proto"]?.split(",")[0] || req.protocol;
    const host = req.headers["x-forwarded-host"] || req.get("host");
    return `${protocol}://${host}`;
};

const isValidHttpUrl = (value) => {
    try {
        const url = new URL(value);
        return url.protocol === "http:" || url.protocol === "https:";
    } catch {
        return false;
    }
};

export const SaveUrl = async (req, res) => {
    const longUrl = req.body?.longUrl;

    if (typeof longUrl !== "string" || !isValidHttpUrl(longUrl)) {
        return res.status(400).json({
            ok: false,
            error: "A valid http(s) longUrl is required",
        });
    }

    try {
        const shortId = generateShortId(7);
        const newUrl = new URLs({ longUrl, shortId });
        await newUrl.save();
        res.status(200).json({
            ok: true,
            shortUrl: `${getBaseUrl(req)}/${shortId}`,
        });
    } catch (error) {
        console.error("SaveUrl failed:", error.message);
        res.status(500).json({
            ok: false,
            error: error.message,
        });
    }
};
