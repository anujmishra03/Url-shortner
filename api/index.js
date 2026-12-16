
const app = require("../server");
const connectDB = require("../config/db");
const { connectRedis } = require("../config/redis");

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

module.exports = async (req, res) => {
    try {
        await initializeServices();
        return app(req, res);
    } catch (error) {
        console.error("Serverless initialization failed:", error.message);

        return res.status(500).json({
            message: "Service initialization failed"
        });
    }
};
    