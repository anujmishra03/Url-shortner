
const helmet = require("helmet");
const cors = require("cors");
require("dotenv").config();

const express = require("express");
const connectDB = require("./config/db");
const { connectRedis } = require("./config/redis");

const { redirectUrl } = require("./controllers/urlController");

const app = express();

let initializationPromise;

const initializeServices = () => {
    if (!initializationPromise) {
        initializationPromise = Promise.all([
            connectDB(),
            connectRedis()
        ]).catch((error) => {
            initializationPromise = null;
            throw error;
        });
    }

    return initializationPromise;
};

// Security middleware
app.use(helmet());

// CORS configuration
const allowedOrigins = [
    "http://localhost:5173",
    process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "DELETE"]
}));

app.use(express.json({ limit: "10kb" }));

// Initialize MongoDB and Redis before handling requests
app.use(async (req, res, next) => {
    try {
        await initializeServices();
        next();
    } catch (error) {
        next(error);
    }
});

// API routes
app.use("/api", require("./routes/urlRoutes"));

// Health check
app.get("/", (req, res) => {
    res.status(200).json({
        message: "URL Shortener API is running!",
        status: "healthy"
    });
});

// Redirect short URLs
app.get("/:shortCode", redirectUrl);

// Error handler
app.use((error, req, res, next) => {
    console.error("Application Error:", error.message);

    if (res.headersSent) {
        return next(error);
    }

    res.status(500).json({
        message: "Internal server error"
    });
});

// Local development
if (require.main === module) {
    const PORT = process.env.PORT || 3000;

    initializeServices()
        .then(() => {
            app.listen(PORT, () => {
                console.log(`Server running on port ${PORT}`);
            });
        })
        .catch((error) => {
            console.error("Server startup failed:", error.message);
            process.exit(1);
        });
}

module.exports = app;
