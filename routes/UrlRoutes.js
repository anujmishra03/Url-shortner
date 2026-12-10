const express = require("express");
const { rateLimit } = require("express-rate-limit");
const {getDashboardStats} = require("../controllers/urlController");

const router = express.Router();

const {
    createShortUrl,
    getUrlStats,
    getAllUrls,
    deleteUrl
} = require("../controllers/urlController");

const createUrlLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        message: "Too many URL creation requests. Try again in a minute."
    }
});

// Create URL
router.post("/shorten", createUrlLimiter, createShortUrl);

// Get URL statistics
router.get("/stats/:shortCode", getUrlStats);

// Get all URLs
router.get("/urls", getAllUrls);

// Delete URL
router.delete("/urls/:shortCode", deleteUrl);
router.get("/analytics", getDashboardStats);

module.exports = router;