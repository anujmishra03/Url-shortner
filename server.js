const helmet = require("helmet");
const cors = require("cors");
require("dotenv").config();

const express = require("express");
const connectDB = require("./config/db");
const { connectRedis } = require("./config/redis");

const {
    redirectUrl
} = require("./controllers/urlController");

const app = express();
app.use(helmet());

app.use(cors({
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "DELETE"]
}));

app.use(express.json({ limit: "10kb" }));

app.use(express.json());

app.use("/api", require("./routes/urlRoutes"));

app.get("/", (req, res) => {
    res.send("URL Shortener API is running!");
});

app.get("/:shortCode", redirectUrl);

const PORT = process.env.PORT || 3000;

const startServer = async () => {
    try {
        await connectDB();
        await connectRedis();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();