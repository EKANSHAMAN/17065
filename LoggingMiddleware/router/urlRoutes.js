import express from "express";
import { createShortUrl, redirectUrl, getStats } from "../controller/urlController.js";

const router = express.Router();

router.post("/shorturls", createShortUrl);
router.get("/shorturls/:code", getStats);
router.get("/:code", redirectUrl);

export default router;
