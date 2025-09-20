import Url from "../models/Url.js";
import { v4 as uuidv4 } from "uuid";

// Create Short URL
export const createShortUrl = async (req, res) => {
  try {
    const { url, validity = 30, shortcode } = req.body;
    const expiry = new Date(Date.now() + validity * 60000);
    const code = shortcode || uuidv4().slice(0, 6);

    const existing = await Url.findOne({ shortCode: code });
    if (existing) return res.status(400).json({ error: "Shortcode already in use" });

    const newUrl = await Url.create({ originalUrl: url, shortCode: code, expiry });
    res.status(201).json({
      shortLink: `${req.protocol}://${req.get("host")}/${code}`,
      expiry: expiry.toISOString(),
    });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
};

// Redirect
export const redirectUrl = async (req, res) => {
  try {
    const { code } = req.params;
    const url = await Url.findOne({ shortCode: code });

    if (!url) return res.status(404).json({ error: "Short URL not found" });
    if (url.expiry < Date.now()) return res.status(410).json({ error: "Link expired" });

    // track click
    url.clicks.push({
      referrer: req.get("referrer") || "direct",
      ip: req.ip,
      location: "coarse-location", // integrate with GeoIP if needed
    });
    await url.save();

    res.redirect(url.originalUrl);
  } catch {
    res.status(500).json({ error: "Server error" });
  }
};

// Get Stats
export const getStats = async (req, res) => {
  try {
    const { code } = req.params;
    const url = await Url.findOne({ shortCode: code });

    if (!url) return res.status(404).json({ error: "Not found" });

    res.json({
      originalUrl: url.originalUrl,
      createdAt: url.createdAt,
      expiry: url.expiry,
      totalClicks: url.clicks.length,
      clicks: url.clicks,
    });
  } catch {
    res.status(500).json({ error: "Server error" });
  }
};
