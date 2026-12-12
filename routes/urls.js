import express from "express";
import { SaveUrl } from "../controllers/SaveUrl.js";
import { RedirectURL } from "../controllers/RedirectURl.js";

const router = express.Router();

router.post("/save", SaveUrl);
router.get("/:shortId", RedirectURL);

export default router;