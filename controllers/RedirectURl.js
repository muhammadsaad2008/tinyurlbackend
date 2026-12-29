import { URLs } from "../models/url.js";
import { setCache, getCache } from "../utils/redis.js";

export const RedirectURL = async (req, res) => {
  const { shortId } = req.params;
  try {
    const cacheUrl = await getCache(shortId);
    if (cacheUrl) {
      res.redirect(cacheUrl);
      return;
    }
    const url = await URLs.findOne({ shortId });
    if (!url) {
      res.status(404).json({ ok: false, error: "Short URL not found" });
      return;
    }
    await setCache(shortId, url.longUrl);
    res.redirect(url.longUrl);
  } catch (error) {
    console.log("[v0] Redirect failed:", error);
    res.status(500).json({ ok: false, error: "Internal Server Error" });
  }
};
