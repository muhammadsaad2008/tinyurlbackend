import { URLs } from "../models/url.js";

export const RedirectURL = async (req, res) => {
    const { shortId } = req.params;
    try {
        const urlEntry = await URLs.findOne({ shortId });
        if (!urlEntry) {
            return res.status(404).json({ ok: false, error: "Short URL not found" });
        }
        res.redirect(urlEntry.longUrl);
    } catch (error) {
        console.error("RedirectURL failed:", error.message);
        res.status(500).json({
            ok: false,
            error: error.message,
        });
    }
};
